# pip install mediapipe opencv-python
import cv2, mediapipe as mp

# 1) 모델/옵션 준비 (gesture_recognizer.task 파일 경로 지정)
BaseOptions = mp.tasks.BaseOptions
GestureRecognizer = mp.tasks.vision.GestureRecognizer
GestureRecognizerOptions = mp.tasks.vision.GestureRecognizerOptions
VisionRunningMode = mp.tasks.vision.RunningMode
ClassifierOptions = mp.tasks.components.processors.ClassifierOptions

options = GestureRecognizerOptions(
    base_options=BaseOptions(model_asset_path="gesture_recognizer.task"),  # 모델 번들(.task)
    running_mode=VisionRunningMode.VIDEO,
    canned_gesture_classifier_options = ClassifierOptions(
        score_threshold = 0.6,
    ),
    num_hands=1
)

# 2) 웹캠에서 프레임 읽어 분류
with GestureRecognizer.create_from_options(options) as recognizer:
    cap = cv2.VideoCapture(0)
    ts_ms = 0
    while True:
        ok, frame = cap.read()
        if not ok:break

        frame = cv2.flip(frame, 1)
        rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)

        mp_image = mp.Image(image_format=mp.ImageFormat.SRGB, data=rgb)
        ts_ms += 33  # 대략 30FPS 기준 타임스탬프
        result = recognizer.recognize_for_video(mp_image, ts_ms)

        text = "No hand"
        if result.gestures:
            # 가장 첫 손의 1등 제스처
            top = result.gestures[0][0]
            text = f"{top.category_name} ({top.score:.2f})"

        cv2.rectangle(frame, (0,0), (260,50), (0,0,0), -1)
        cv2.putText(frame, text, (10,33), cv2.FONT_HERSHEY_SIMPLEX, 0.8, (200,255,200), 2, cv2.LINE_AA)
        cv2.imshow("Gesture Recognizer (q to quit)", frame)
        if cv2.waitKey(1) & 0xFF == ord('q'): break
    cap.release()
    cv2.destroyAllWindows()
