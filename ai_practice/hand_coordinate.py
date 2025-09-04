# step3_2_webcam_stream.py
import cv2, time
import mediapipe as mp

CAPTURE_INTERVAL_SEC = 1.0
last_capture_ts = time.time() - CAPTURE_INTERVAL_SEC

# mediapipe 에서 손 인식 모델 불러오기
mp_hands = mp.solutions.hands
mp_drawing = mp.solutions.drawing_utils
mp_styles   = mp.solutions.drawing_styles

cap = cv2.VideoCapture(0)  # 웹캠

# [NEW] 정규화 좌표(x,y∈[0,1])를 화면 해상도에 맞춘 '픽셀 좌표'로 변환하는 함수
def to_pixel(lm, width, height):
    # lm.x, lm.y는 0~1 사이 비율이므로 이미지 크기에 곱해 픽셀로 바꿈
    return int(lm.x * width), int(lm.y * height)

with mp_hands.Hands(
    static_image_mode=False,     # 동영상/웹캠 → 추적 포함
    max_num_hands=2,             # 최대 손 개수
    model_complexity=1,          # 모델 정밀도 높을수록 정확하지만 느려짐
    min_detection_confidence=0.7,# 손을 찾아낼 때 최소 신뢰도
    min_tracking_confidence=0.7  # 손을 추적하고 있을 때 최소 신뢰도
) as hands:
    while True:
        # 손의 관절을 파악하기 위해 영상에서 한 프레임을 캡쳐하는거임
        # 그래야 그 이미지를 기준으로 손의 위치를 파악함
        ok, frame_bgr = cap.read()
        if not ok:
            break
        
        # 좌우 반전(거울 모드)
        frame_bgr = cv2.flip(frame_bgr, 1)

        # [NEW] 현재 프레임의 높이/너비를 가져와서 이후 픽셀 변환에 사용
        h, w = frame_bgr.shape[:2]

        # MediaPipe는 RGB를 기대하므로 색상 변환
        frame_rgb = cv2.cvtColor(frame_bgr, cv2.COLOR_BGR2RGB)

        # 이 한 프레임에 대해 손 검출 + 랜드마크 추적 수행
        result = hands.process(frame_rgb)

        captured_any = False

        # 손에 점이랑 뼈대 그리기 + 좌표 꺼내기
        if result.multi_hand_landmarks:
            # [NEW] 좌/우손 정보가 있을 수 있으므로 함께 순회 (없으면 None일 수 있음)
            handed_list = result.multi_handedness if result.multi_handedness else [None] * len(result.multi_hand_landmarks)
            
            now_ts = time.time()
            should_capture = (now_ts - last_capture_ts) >= CAPTURE_INTERVAL_SEC

            # [NEW] 여러 손(최대 2개)을 각각 처리
            for hand_lm, handed in zip(result.multi_hand_landmarks, handed_list):
                # 1) 뼈대 시각화
                mp_drawing.draw_landmarks(
                    frame_bgr, hand_lm, mp_hands.HAND_CONNECTIONS,
                    mp_styles.get_default_hand_landmarks_style(),
                    mp_styles.get_default_hand_connections_style()
                )

                # 2) 정규화 좌표 21개(x,y,z)를 리스트로 추출 (학습용 데이터 형태 파악)
                #    hand_lm.landmark는 21개의 랜드마크를 담고 있음
                normalized_coords = [(lm.x, lm.y, lm.z) for lm in hand_lm.landmark]  # [NEW]

                if should_capture:
                    # [NEW] 콘솔에 앞 3개만 맛보기 출력(과도한 로그 방지)
                    print("norm xyz (first 3):", [[round(a,4) for a in p] for p in normalized_coords[:3]])
                    captured_any = True

                # 3) 특정 포인트(예: 검지 끝 8번)의 픽셀 좌표 구해서 시각화
                idx_tip = hand_lm.landmark[8]                         # [NEW] 8번은 '검지 끝'
                px, py = to_pixel(idx_tip, w, h)                      # [NEW] 픽셀 좌표로 변환
                cv2.circle(frame_bgr, (px, py), 6, (0, 255, 255), -1) # [NEW] 화면에 점 찍기
                cv2.putText(                                           # [NEW] 좌표 텍스트로 표시
                    frame_bgr, f"(8) {px},{py}", (px+8, py-8),
                    cv2.FONT_HERSHEY_SIMPLEX, 0.5, (0, 230, 255), 1, cv2.LINE_AA
                )

                # 4) 손목(0번) 위치에 'Left/Right + score' 라벨 표시 (가능할 때)
                if handed is not None:                                 # [NEW]
                    label = handed.classification[0].label             # 'Left' or 'Right'
                    score = handed.classification[0].score             # 0~1 신뢰도
                    wrist_px, wrist_py = to_pixel(hand_lm.landmark[0], w, h)
                    cv2.putText(
                        frame_bgr, f"{label} ({score:.2f})",
                        (wrist_px+8, wrist_py-8),
                        cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 200, 255), 2, cv2.LINE_AA
                    )

            if should_capture and captured_any:
                last_capture_ts = now_ts

        # 웹캠 창 띄우기
        cv2.imshow("STEP 3-2 (Press q to quit)", frame_bgr)
        if cv2.waitKey(1) & 0xFF == ord('q'):
            break

cap.release()
cv2.destroyAllWindows()
