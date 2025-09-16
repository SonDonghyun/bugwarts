# collect_holistic_sequence_per_class_fixed.py
import cv2
import mediapipe as mp
import numpy as np
import os
from collections import deque

# =========================
# 설정 (여기서 class_num만 바꾸세요)
# =========================
gesture = {
    0: 'run',
    1: 'search',
    2: 'greet',
    3: 'cold',
    4: 'bored',
    5: 'pray',
    6: 'think',
    7: 'cheer',
    8: 'refuse',
    9: 'shout',
    10: 'sleep',
    11: 'good',
    12: 'love',
    13: 'angry',
    14: 'listen',
}
class_num = 8                     # <<== 수집할 클래스 선택
SEQ_LEN   = 45                    # 시퀀스 길이(프레임 수, 1.5초@30fps)
STRIDE    = 5                     # 시퀀스 추출 간격(1이면 매 프레임, 5면 5프레임마다)
SAVE_DIR  = '../main_data'
DRAW_PREVIEW = True

os.makedirs(SAVE_DIR, exist_ok=True)
save_path = os.path.join(SAVE_DIR, f"data_gesture_{gesture[class_num]}.csv")

# =========================
# MediaPipe 준비
# =========================
mp_drawing  = mp.solutions.drawing_utils
mp_styles   = mp.solutions.drawing_styles
mp_holistic = mp.solutions.holistic

# =========================
# 유틸(피처: 1프레임 → 36차원)
# 손 각도 30(좌15+우15) + 팔 4(엘보2, 어깨2) + 머리 2(roll, yaw 근사)
# =========================
def _norm(v, axis=-1, eps=1e-7):
    n = np.linalg.norm(v, axis=axis, keepdims=True)
    return v / (n + eps)

def _angle_3pts(a, b, c):
    # ∠ABC (벡터 BA, BC 끼인각 0~180도)
    ba = a - b
    bc = c - b
    ba = _norm(ba, axis=-1)
    bc = _norm(bc, axis=-1)
    cosv = np.sum(ba * bc, axis=-1)
    cosv = np.clip(cosv, -1.0, 1.0)
    return np.degrees(np.arccos(cosv))

def _hand_angles_15(hand_xyz):  # (21,3) -> (15,)
    if hand_xyz is None:
        return np.zeros(15, dtype=np.float32)
    # parent-child 뼈대 20개
    p = np.array([0,1,2,3,  0,5,6,7,  0,9,10,11,  0,13,14,15,  0,17,18,19])
    c = np.array([1,2,3,4,  5,6,7,8,  9,10,11,12, 13,14,15,16, 17,18,19,20])
    v = hand_xyz[c] - hand_xyz[p]         # (20,3)
    v = _norm(v, axis=1)
    # 인접 뼈대 쌍 15개 (각 손가락당 3개 관절각)
    a1 = np.array([0,1,2,  4,5,6,  8,9,10,  12,13,14,  16,17,18])
    a2 = np.array([1,2,3,  5,6,7,  9,10,11,  13,14,15,  17,18,19])
    dots = np.sum(v[a1] * v[a2], axis=1)
    dots = np.clip(dots, -1.0, 1.0)
    return np.degrees(np.arccos(dots)).astype(np.float32)  # (15,)

def _get_pose_xyz(pose_lms):
    if pose_lms is None:
        return None
    return np.array([[lm.x, lm.y, lm.z] for lm in pose_lms.landmark], dtype=np.float32)

def _get_hand_xyz(hand_lms):
    if hand_lms is None:
        return None
    return np.array([[lm.x, lm.y, lm.z] for lm in hand_lms.landmark], dtype=np.float32)

def _pick_hands_lr(results):
    """
    Holistic 전용: 왼손/오른손을 속성에서 직접 가져옴.
    multi_hand_landmarks/multi_handedness 사용하지 않습니다.
    """
    left  = _get_hand_xyz(results.left_hand_landmarks)  if hasattr(results, 'left_hand_landmarks')  else None
    right = _get_hand_xyz(results.right_hand_landmarks) if hasattr(results, 'right_hand_landmarks') else None
    return left, right

def _shoulder_width(pose):
    LSh, RSh = 11, 12
    return np.linalg.norm(pose[LSh] - pose[RSh]) + 1e-7

def extract_features(results):
    """
    1프레임 피처 (36,)
      손: L 15 + R 15 = 30
      팔: 엘보 굽힘 2 + 어깨 들어올림 근사 2 = 4
      머리: roll, yaw 근사 = 2
    """
    pose = _get_pose_xyz(results.pose_landmarks)
    handL, handR = _pick_hands_lr(results)

    # 어깨폭 기준 정규화(동일 스케일)
    if pose is not None:
        scale = _shoulder_width(pose)
        center = pose.mean(axis=0)
        pose_n = (pose - center) / scale
    else:
        pose_n = None
        center = np.zeros(3, dtype=np.float32)
        scale = 1.0

    if handL is not None:
        handL = (handL - center) / scale
    if handR is not None:
        handR = (handR - center) / scale

    angL = _hand_angles_15(handL)
    angR = _hand_angles_15(handR)

    LSh, RSh, LEl, REl, LWr, RWr, LHp, RHp, Nose, LEar, REar = 11,12,13,14,15,16,23,24,0,7,8
    if pose_n is not None:
        ang_elbow_L    = float(_angle_3pts(pose_n[LSh], pose_n[LEl], pose_n[LWr]))
        ang_elbow_R    = float(_angle_3pts(pose_n[RSh], pose_n[REl], pose_n[RWr]))
        ang_shoulder_L = float(_angle_3pts(pose_n[LHp], pose_n[LSh], pose_n[LWr]))
        ang_shoulder_R = float(_angle_3pts(pose_n[RHp], pose_n[RSh], pose_n[RWr]))
        # 머리 roll: 어깨선 기울기, yaw: 코~귀 x거리 비대칭
        dx = pose_n[RSh][0] - pose_n[LSh][0]
        dy = pose_n[RSh][1] - pose_n[LSh][1]
        head_roll = np.degrees(np.arctan2(dy, dx))
        head_yaw  = float(abs(pose_n[Nose][0]-pose_n[REar][0]) - abs(pose_n[Nose][0]-pose_n[LEar][0]))
    else:
        ang_elbow_L=ang_elbow_R=ang_shoulder_L=ang_shoulder_R=0.0
        head_roll=head_yaw=0.0

    feats = np.concatenate([
        angL, angR,  # 30
        np.array([ang_elbow_L, ang_elbow_R, ang_shoulder_L, ang_shoulder_R], dtype=np.float32),  # 4
        np.array([head_roll, head_yaw], dtype=np.float32)  # 2
    ], dtype=np.float32)  # (36,)
    return feats

# =========================
# 수집 루프
# =========================
cap = cv2.VideoCapture(0)

FEATURE_DIM = 36
# 기존 스타일처럼 default_array 누적(첫 행은 더미)
default_array = np.zeros((1, SEQ_LEN * FEATURE_DIM + 1), dtype=np.float32)
seq_buffer = deque(maxlen=SEQ_LEN)
frame_count = 0

with mp_holistic.Holistic(
    static_image_mode=False,
    model_complexity=2,
    enable_segmentation=False,
    smooth_segmentation=True
) as holistic:
    print(f"[INFO] Collecting class: {gesture[class_num]} (id={class_num})")
    print(f"[INFO] Save to: {save_path}  |  'q' to quit")

    while cap.isOpened():
        status, frame = cap.read()
        if not status:
            continue

        frame = cv2.flip(frame, 1)
        rgb   = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
        rgb.flags.writeable = False
        results = holistic.process(rgb)
        rgb.flags.writeable = True
        bgr   = cv2.cvtColor(rgb, cv2.COLOR_RGB2BGR)

        # 피처 추출 → 시퀀스 버퍼에 적재
        feats = extract_features(results)           # (36,)
        seq_buffer.append(feats)
        frame_count += 1

        # 시퀀스가 가득 찼고, STRIDE 간격이 맞으면 1 샘플로 저장
        if len(seq_buffer) == SEQ_LEN and (frame_count % STRIDE == 0):
            sample = np.stack(list(seq_buffer), axis=0)     # (T,F)
            row = sample.reshape(-1).astype(np.float32)  # (T*F,)
            row_with_label = np.concatenate([row, [float(class_num)]], dtype=np.float32)
            default_array = np.vstack((default_array, row_with_label[None, :]))

        # 미리보기(선택)
        if DRAW_PREVIEW:
            if results.face_landmarks:
                mp_drawing.draw_landmarks(
                    bgr, results.face_landmarks,
                    mp_holistic.FACEMESH_TESSELATION,
                    landmark_drawing_spec=None,
                    connection_drawing_spec=mp_styles.get_default_face_mesh_tesselation_style())
            if results.pose_landmarks:
                mp_drawing.draw_landmarks(
                    bgr, results.pose_landmarks,
                    mp_holistic.POSE_CONNECTIONS,
                    landmark_drawing_spec=mp_styles.get_default_pose_landmarks_style())
            if results.left_hand_landmarks:
                mp_drawing.draw_landmarks(
                    bgr, results.left_hand_landmarks, mp_holistic.HAND_CONNECTIONS)
            if results.right_hand_landmarks:
                mp_drawing.draw_landmarks(
                    bgr, results.right_hand_landmarks, mp_holistic.HAND_CONNECTIONS)

            cv2.putText(
                bgr,
                f"{gesture[class_num]}  len={len(seq_buffer)}  rows={default_array.shape[0]-1}",
                (10, 30), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0,255,0), 2, cv2.LINE_AA
            )

        cv2.imshow('Holistic Sequence Collector', bgr)
        if cv2.waitKey(1) & 0xFF == ord('q'):
            break

cap.release()
cv2.destroyAllWindows()

# 저장 (맨 첫 더미행 제외)
np.savetxt(save_path, default_array[1:, :], delimiter=',')
print(f"[DONE] saved: {save_path}  rows={default_array.shape[0]-1}, cols={default_array.shape[1]}")
