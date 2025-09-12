# holistic_infer.py
# MediaPipe Holistic + (45x36) 피처 + CNN-LSTM(.pth) 실시간 추론

import os
import cv2
import numpy as np
import torch
import torch.nn as nn
from collections import deque, OrderedDict
import mediapipe as mp

# =========================
# 설정
# =========================
MODEL_PATH = 'model/best_model_v1.pth'   # <- 다운로드한 모델 경로
SEQ_LEN    = 45
FEAT_DIM   = 36
GESTURE    = {0: 'run', 1: 'search', 2: 'greet', 3: 'cold', 4: 'bored'}
NUM_CLASSES = len(GESTURE)
SMOOTH_N   = 5       # 최근 N회 확률 평균
THRESHOLD  = 0.5     # 이 이상일 때만 라벨 표기

# =========================
# 모델 정의 (입력: (B, 45, 36))
# =========================
class CNN_LSTM(nn.Module):
    def __init__(self, input_feat_dim=36, cnn_out=64, lstm_units=32, num_classes=NUM_CLASSES):
        super().__init__()
        self.conv1 = nn.Conv1d(in_channels=input_feat_dim, out_channels=cnn_out, kernel_size=3, stride=1, padding=1)
        self.bn1   = nn.BatchNorm1d(cnn_out)
        self.relu  = nn.ReLU()
        self.lstm  = nn.LSTM(input_size=cnn_out, hidden_size=lstm_units, num_layers=1,
                             dropout=0.2, batch_first=True, bidirectional=False)
        self.fc    = nn.Linear(lstm_units, num_classes)

    def forward(self, x):               # x: (B, T, C)
        x = x.permute(0, 2, 1)          # (B, C, T)
        x = self.relu(self.bn1(self.conv1(x)))  # (B, 64, T)
        x = x.permute(0, 2, 1)          # (B, T, 64)
        out, _ = self.lstm(x)           # (B, T, units)
        x = out[:, -1, :]               # (B, units)
        x = self.fc(x)                  # (B, num_classes)  (logits)
        return x

# =========================
# MediaPipe 유틸 (학습과 동일)
# =========================
mp_drawing  = mp.solutions.drawing_utils
mp_styles   = mp.solutions.drawing_styles
mp_holistic = mp.solutions.holistic

def _norm(v, axis=-1, eps=1e-7):
    n = np.linalg.norm(v, axis=axis, keepdims=True)
    return v / (n + eps)

def _angle_3pts(a, b, c):
    ba = a - b; bc = c - b
    ba = _norm(ba, axis=-1); bc = _norm(bc, axis=-1)
    cosv = np.sum(ba * bc, axis=-1)
    cosv = np.clip(cosv, -1.0, 1.0)
    return np.degrees(np.arccos(cosv))

def _get_xyz(lms):
    if lms is None:
        return None
    return np.array([[lm.x, lm.y, lm.z] for lm in lms.landmark], dtype=np.float32)

def _hand_angles_15(hand_xyz):  # (21,3)->(15,)
    if hand_xyz is None:
        return np.zeros(15, dtype=np.float32)
    p = np.array([0,1,2,3,  0,5,6,7,  0,9,10,11,  0,13,14,15,  0,17,18,19])
    c = np.array([1,2,3,4,  5,6,7,8,  9,10,11,12, 13,14,15,16,  17,18,19,20])
    v = hand_xyz[c] - hand_xyz[p]
    v = _norm(v, axis=1)
    a1 = np.array([0,1,2,  4,5,6,  8,9,10,  12,13,14,  16,17,18])
    a2 = np.array([1,2,3,  5,6,7,  9,10,11,  13,14,15,  17,18,19])
    dots = np.sum(v[a1] * v[a2], axis=1)
    dots = np.clip(dots, -1.0, 1.0)
    return np.degrees(np.arccos(dots)).astype(np.float32)

def _shoulder_width(pose):
    LSh, RSh = 11, 12
    return np.linalg.norm(pose[LSh] - pose[RSh]) + 1e-7

def extract_features(results):
    """
    1프레임 → (36,)
    손 각도 30(좌15+우15) + 팔 4 + 머리 2
    """
    pose   = _get_xyz(results.pose_landmarks)
    left   = _get_xyz(results.left_hand_landmarks)  if hasattr(results, 'left_hand_landmarks')  else None
    right  = _get_xyz(results.right_hand_landmarks) if hasattr(results, 'right_hand_landmarks') else None

    if pose is not None:
        scale  = _shoulder_width(pose)
        center = pose.mean(axis=0)
        pose_n = (pose - center) / scale
    else:
        pose_n = None
        center = np.zeros(3, dtype=np.float32)
        scale = 1.0

    if left  is not None:  left  = (left  - center) / scale
    if right is not None:  right = (right - center) / scale

    angL = _hand_angles_15(left)
    angR = _hand_angles_15(right)

    LSh,RSh,LEl,REl,LWr,RWr,LHp,RHp,Nose,LEar,REar = 11,12,13,14,15,16,23,24,0,7,8
    if pose_n is not None:
        ang_elbow_L    = float(_angle_3pts(pose_n[LSh], pose_n[LEl], pose_n[LWr]))
        ang_elbow_R    = float(_angle_3pts(pose_n[RSh], pose_n[REl], pose_n[RWr]))
        ang_shoulder_L = float(_angle_3pts(pose_n[LHp], pose_n[LSh], pose_n[LWr]))
        ang_shoulder_R = float(_angle_3pts(pose_n[RHp], pose_n[RSh], pose_n[RWr]))
        dx = pose_n[RSh][0] - pose_n[LSh][0]; dy = pose_n[RSh][1] - pose_n[LSh][1]
        head_roll = np.degrees(np.arctan2(dy, dx))
        head_yaw  = float(abs(pose_n[Nose][0]-pose_n[REar][0]) - abs(pose_n[Nose][0]-pose_n[LEar][0]))
    else:
        ang_elbow_L=ang_elbow_R=ang_shoulder_L=ang_shoulder_R=0.0
        head_roll=head_yaw=0.0

    feats = np.concatenate([
        angL, angR,
        np.array([ang_elbow_L, ang_elbow_R, ang_shoulder_L, ang_shoulder_R], dtype=np.float32),
        np.array([head_roll, head_yaw], dtype=np.float32)
    ], dtype=np.float32)  # (36,)
    return feats

# =========================
# 메인: 모델 로드 + 실시간 추론
# =========================
def main():
    device = torch.device('cuda:0' if torch.cuda.is_available() else 'cpu')

    # 모델 로드
    model = CNN_LSTM(input_feat_dim=FEAT_DIM, cnn_out=64, lstm_units=32, num_classes=NUM_CLASSES).to(device)
    if not os.path.exists(MODEL_PATH):
        raise FileNotFoundError(f"MODEL_PATH not found: {MODEL_PATH}")
    state = torch.load(MODEL_PATH, map_location=device)

    # state_dict/전체모델 모두 호환
    if isinstance(state, dict) and 'state_dict' in state:
        state = state['state_dict']
    if isinstance(state, dict) and any(k.startswith('module.') for k in state.keys()):
        state = OrderedDict((k.replace('module.', ''), v) for k, v in state.items())
    try:
        model.load_state_dict(state, strict=True)
    except Exception as e:
        print('[warn] strict load failed:', e)
        model.load_state_dict(state, strict=False)
    model.eval()

    # 버퍼
    seq_buf = deque(maxlen=SEQ_LEN)
    prob_buf = deque(maxlen=SMOOTH_N)

    # MediaPipe + 카메라
    cap = cv2.VideoCapture(0)
    with mp_holistic.Holistic(
        static_image_mode=False,
        model_complexity=2,
        enable_segmentation=False,
        smooth_segmentation=True
    ) as holistic:

        while cap.isOpened():
            ok, frame = cap.read()
            if not ok:
                continue

            frame = cv2.flip(frame, 1)
            rgb   = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
            rgb.flags.writeable = False
            results = holistic.process(rgb)
            rgb.flags.writeable = True

            # 피처 추출 & 버퍼 적재
            feats = extract_features(results)        # (36,)
            seq_buf.append(feats)

            # 추론
            label_txt = 'collecting...'; conf_txt = ''
            if len(seq_buf) == SEQ_LEN:
                x = np.stack(list(seq_buf), axis=0).astype(np.float32)  # (45,36)
                x = torch.from_numpy(x)[None, ...].to(device)           # (1,45,36)
                with torch.no_grad():
                    logits = model(x)                                    # (1, num_classes)
                    probs  = torch.softmax(logits, dim=1).cpu().numpy()[0]
                prob_buf.append(probs)
                probs_avg = np.mean(prob_buf, axis=0)
                pred_idx  = int(np.argmax(probs_avg))
                pred_conf = float(probs_avg[pred_idx])
                if pred_conf >= THRESHOLD:
                    label_txt = f"{GESTURE.get(pred_idx, str(pred_idx))}"
                    conf_txt  = f"{pred_conf*100:.1f}%"
                else:
                    label_txt = "unsure"
                    conf_txt  = f"{pred_conf*100:.1f}%"

            # 시각화
            bgr = cv2.cvtColor(rgb, cv2.COLOR_RGB2BGR)
            if results.pose_landmarks:
                mp_drawing.draw_landmarks(
                    bgr, results.pose_landmarks, mp_holistic.POSE_CONNECTIONS,
                    landmark_drawing_spec=mp_styles.get_default_pose_landmarks_style())
            if results.left_hand_landmarks:
                mp_drawing.draw_landmarks(bgr, results.left_hand_landmarks, mp_holistic.HAND_CONNECTIONS)
            if results.right_hand_landmarks:
                mp_drawing.draw_landmarks(bgr, results.right_hand_landmarks, mp_holistic.HAND_CONNECTIONS)

            cv2.rectangle(bgr, (10,10), (360,70), (0,0,0), -1)
            cv2.putText(bgr, f"Pred: {label_txt}", (20,45), cv2.FONT_HERSHEY_SIMPLEX, 0.9, (0,255,0), 2, cv2.LINE_AA)
            if conf_txt:
                cv2.putText(bgr, conf_txt, (250,45), cv2.FONT_HERSHEY_SIMPLEX, 0.8, (0,255,255), 2, cv2.LINE_AA)

            cv2.imshow('Holistic + CNN_LSTM Inference (q to quit)', bgr)
            if cv2.waitKey(1) & 0xFF == ord('q'):
                break

    cap.release()
    cv2.destroyAllWindows()

if __name__ == '__main__':
    main()
