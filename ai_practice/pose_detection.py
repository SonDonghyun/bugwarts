# step3_2_webcam_stream_pose.py
import cv2, time
import mediapipe as mp

CAPTURE_INTERVAL_SEC = 1.0
last_capture_ts = time.time() - CAPTURE_INTERVAL_SEC

# mediapipe pose
mp_pose = mp.solutions.pose
mp_drawing = mp.solutions.drawing_utils
mp_styles   = mp.solutions.drawing_styles

cap = cv2.VideoCapture(0)  # 웹캠

# 정규화 좌표(x,y∈[0,1]) -> 픽셀 좌표
def to_pixel(lm, width, height):
    return int(lm.x * width), int(lm.y * height)

# [NEW] 간단한 동작(손 들기) 감지 함수
# - y는 아래로 증가하므로, "손목 y < 어깨 y"면 손을 든 것으로 간주
def detect_action(landmarks):
    try:
        ls = landmarks[mp_pose.PoseLandmark.LEFT_SHOULDER.value]
        rs = landmarks[mp_pose.PoseLandmark.RIGHT_SHOULDER.value]
        lw = landmarks[mp_pose.PoseLandmark.LEFT_WRIST.value]
        rw = landmarks[mp_pose.PoseLandmark.RIGHT_WRIST.value]
    except Exception:
        return "No Pose"

    left_up  = lw.visibility > 0.5 and ls.visibility > 0.5 and (lw.y < ls.y)
    right_up = rw.visibility > 0.5 and rs.visibility > 0.5 and (rw.y < rs.y)

    if left_up and right_up:
        return "Both Hands Up"
    elif left_up:
        return "Left Hand Up"
    elif right_up:
        return "Right Hand Up"
    else:
        return "Neutral"

with mp_pose.Pose(
    static_image_mode=False,        # 동영상/웹캠
    model_complexity=1,             # 복잡도(0/1/2): 높을수록 정확하지만 느림
    smooth_landmarks=True,
    min_detection_confidence=0.7,   # 최초 감지 최소 신뢰도
    min_tracking_confidence=0.7     # 추적 최소 신뢰도
) as pose:
    while True:
        ok, frame_bgr = cap.read()
        if not ok:
            break

        # 좌우 반전(거울 모드)
        frame_bgr = cv2.flip(frame_bgr, 1)
        h, w = frame_bgr.shape[:2]

        # Mediapipe는 RGB 입력
        frame_rgb = cv2.cvtColor(frame_bgr, cv2.COLOR_BGR2RGB)

        # 포즈 감지
        result = pose.process(frame_rgb)

        captured_any = False
        if result.pose_landmarks:
            plms = result.pose_landmarks.landmark

            # [1] 동작 인식 (간단 규칙)
            action = detect_action(plms)
            cv2.putText(
                frame_bgr, f"Action: {action}",
                (20, 40), cv2.FONT_HERSHEY_SIMPLEX, 1.0, (0, 255, 200), 2, cv2.LINE_AA
            )

            # [2] 관절 그리기
            mp_drawing.draw_landmarks(
                frame_bgr, result.pose_landmarks, mp_pose.POSE_CONNECTIONS,
                landmark_drawing_spec=mp_styles.get_default_pose_landmarks_style()
            )

            # [3] 예시 랜드마크: 오른손목(16)의 픽셀 좌표 표시
            r_wrist = plms[mp_pose.PoseLandmark.RIGHT_WRIST.value]
            px, py = to_pixel(r_wrist, w, h)
            cv2.circle(frame_bgr, (px, py), 6, (0, 255, 255), -1)
            cv2.putText(
                frame_bgr, f"(RWrist) {px},{py}",
                (px+8, py-8), cv2.FONT_HERSHEY_SIMPLEX, 0.5, (0, 230, 255), 1, cv2.LINE_AA
            )

            # [4] 1초마다 정규화 좌표(x,y,z,visibility) 콘솔 출력
            now_ts = time.time()
            if (now_ts - last_capture_ts) >= CAPTURE_INTERVAL_SEC:
                # 앞 3개 랜드마크만 맛보기 출력
                norm_coords = [(lm.x, lm.y, lm.z, lm.visibility) for lm in plms]
                preview = [[round(a,4) for a in p] for p in norm_coords[:3]]
                print("norm xyzw (first 3):", preview)
                last_capture_ts = now_ts
                captured_any = True

        # 미리보기 창
        cv2.imshow("STEP 3-2 POSE (Press q to quit)", frame_bgr)
        if cv2.waitKey(1) & 0xFF == ord('q'):
            break

cap.release()
cv2.destroyAllWindows()
