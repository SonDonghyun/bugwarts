# step3_2_webcam_stream.py
import cv2
import mediapipe as mp

# mediapipe 에서 손 인식 모델 불러오기
mp_hands = mp.solutions.hands
mp_drawing = mp.solutions.drawing_utils
mp_styles   = mp.solutions.drawing_styles

cap = cv2.VideoCapture(0)  # 웹캠

with mp_hands.Hands(
    static_image_mode=False,     # 동영상/웹캠 → 추적 포함
    max_num_hands=2,    # 최대 손 개수
    model_complexity=1,     # 모델 정밀도 높을수록 정확하지만 느려짐
    min_detection_confidence=0.7,   # 손을 찾아낼 때 최소 신뢰도
    min_tracking_confidence=0.7     # 손을 추적하고 있을 때 최소 신뢰도
) as hands:
    while True:
        # 손의 관절을 파악하기 위해 영상에서 한 프레임을 캡쳐하는거임
        # 그래야 그 이미지를 기준으로 손의 위치를 파악함
        ok, frame_bgr = cap.read()
        if not ok:
            break
        
        # 좌우 반전
        frame_bgr = cv2.flip(frame_bgr, 1)

        frame_rgb = cv2.cvtColor(frame_bgr, cv2.COLOR_BGR2RGB)
        result = hands.process(frame_rgb)

        # 손에 점이랑 뼈대 그리기
        if result.multi_hand_landmarks:
            for lm in result.multi_hand_landmarks:
                mp_drawing.draw_landmarks(
                    frame_bgr, lm, mp_hands.HAND_CONNECTIONS,
                    mp_styles.get_default_hand_landmarks_style(),
                    mp_styles.get_default_hand_connections_style()
                )

        # 웹캡 창 키는거
        cv2.imshow("STEP 3-2 (Press q to quit)", frame_bgr)
        if cv2.waitKey(1) & 0xFF == ord('q'):
            break

cap.release()
cv2.destroyAllWindows()
