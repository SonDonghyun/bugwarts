# pip install mediapipe opencv-python
import cv2, mediapipe as mp, time
from collections import deque

# --- 모델 준비 ---
BaseOptions = mp.tasks.BaseOptions
GestureRecognizer = mp.tasks.vision.GestureRecognizer
GestureRecognizerOptions = mp.tasks.vision.GestureRecognizerOptions
VisionRunningMode = mp.tasks.vision.RunningMode
ClassifierOptions = mp.tasks.components.processors.ClassifierOptions

# --- 전환 설정 ---
TARGET_FROM = "Closed_Fist"
TARGET_TO   = "Open_Palm"

# 스무딩(다수결) + 디바운스(연속 프레임) + 쿨다운
SMOOTH_WINDOW   = 5     # 최근 N프레임 다수결
DEBOUNCE_FRAMES = 3     # FROM/TO 각각 최소 연속 프레임 수
COOLDOWN_SEC    = 0.3   # 트리거 후 재발동 대기시간 (원치 않으면 0)

ALLOWLIST = [TARGET_FROM, TARGET_TO]

options = GestureRecognizerOptions(
    base_options=BaseOptions(model_asset_path="gesture_recognizer.task"),
    running_mode=VisionRunningMode.VIDEO,
    num_hands=1,
    canned_gesture_classifier_options=ClassifierOptions(
        score_threshold=0.6,
        max_results=1,
        category_allowlist=ALLOWLIST,
    ),
    min_hand_detection_confidence=0.5,
    min_hand_presence_confidence=0.5,
    min_tracking_confidence=0.5,
)

# --- 스무딩 ---
recent = deque(maxlen=SMOOTH_WINDOW)
def majority_vote(items):
    if not items: return None
    c = {}
    for v in items: c[v] = c.get(v, 0) + 1
    return max(c, key=c.get)

# --- 디바운스 상태 머신 ---
state = "WAIT_FROM"   # WAIT_FROM -> WAIT_TO -> (trigger) -> WAIT_FROM ...
from_cnt = 0
to_cnt   = 0
cooldown_until = 0.0

with GestureRecognizer.create_from_options(options) as recognizer:
    cap = cv2.VideoCapture(0)
    ts_ms = 0

    while True:
        ok, frame = cap.read()
        if not ok: break

        frame = cv2.flip(frame, 1)
        rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)

        mp_image = mp.Image(image_format=mp.ImageFormat.SRGB, data=rgb)
        ts_ms += 33
        result = recognizer.recognize_for_video(mp_image, ts_ms)

        # 원시 예측
        raw_label, raw_score = None, None
        if result.gestures:
            top = result.gestures[0][0]
            raw_label, raw_score = top.category_name, top.score

        # 스무딩
        recent.append(raw_label)
        smoothed = majority_vote(list(recent))

        now = time.time()

        # --- 상태 머신 ---
        if state == "WAIT_FROM":
            # FROM이 연속 DEBOUNCE_FRAMES 프레임 나오면 'FROM 준비 완료'
            if smoothed == TARGET_FROM:
                from_cnt += 1
            elif smoothed is not None:
                from_cnt = 0
            # None(=No hand)은 무시하고 유지

            if from_cnt >= DEBOUNCE_FRAMES:
                state = "WAIT_TO"
                to_cnt = 0  # 다음 단계 카운터 초기화

        elif state == "WAIT_TO":
            # TO가 연속 DEBOUNCE_FRAMES 프레임 나오면 트리거
            if smoothed == TARGET_TO:
                to_cnt += 1
            elif smoothed == TARGET_FROM:
                # 다시 FROM으로 충분히 돌아가면 카운터 리셋(뒤로 가는 느낌)
                to_cnt = 0
            # None은 그대로 카운터 유지

            if to_cnt >= DEBOUNCE_FRAMES and now >= cooldown_until:
                print("트리거됨: 주먹(Closed_Fist) → 손바닥(Open_Palm)")
                cv2.putText(frame, "TRIGGER!", (10, 80),
                            cv2.FONT_HERSHEY_SIMPLEX, 0.9, (0, 200, 255), 3, cv2.LINE_AA)
                cooldown_until = now + COOLDOWN_SEC
                # 다음 사이클을 위해 FROM 대기 상태로 복귀
                state = "WAIT_FROM"
                from_cnt = 0

        # --- 4) 화면에 디버그 정보 표시 ---
        top_text = "No hand"
        if raw_label is not None:
            top_text = f"Pred: {raw_label} ({raw_score:.2f})"
        cv2.rectangle(frame, (0, 0), (420, 90), (0, 0, 0), -1)
        cv2.putText(frame, top_text, (10, 30),
                    cv2.FONT_HERSHEY_SIMPLEX, 0.8, (200, 255, 200), 2, cv2.LINE_AA)
        cv2.putText(frame, f"Smoothed: {smoothed}", (10, 60),
                    cv2.FONT_HERSHEY_SIMPLEX, 0.8, (200, 220, 255), 2, cv2.LINE_AA)

        cv2.imshow("Gesture Recognizer (q to quit)", frame)
        if cv2.waitKey(1) & 0xFF == ord('q'):
            break

    cap.release()
    cv2.destroyAllWindows()
