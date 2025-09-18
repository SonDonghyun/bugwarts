// HolisticONNXTester.jsx
import React, { useEffect, useRef, useState } from "react";
import Webcam from "react-webcam";
import * as ort from "onnxruntime-web";
import {
  FilesetResolver,
  HolisticLandmarker,
  DrawingUtils,
} from "@mediapipe/tasks-vision";

/** =========================
 * 공통 설정 (수집기와 일치)
 * ========================= */
const SEQ_LEN   = 45;
const FEAT_DIM  = 36;
// const MIRROR_INPUT = false;

const GESTURE = {
  0: "run", 1: "search", 2: "greet", 3: "cold", 4: "bored",
  5: "pray", 6: "think", 7: "cheer", 8: "refuse", 9: "shout",
  10: "sleep", 11: "good", 12: "love", 13: "angry", 14: "listen",
};

const WASM_ROOT =
  "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm";
const HOLISTIC_MODEL =
  "https://storage.googleapis.com/mediapipe-models/holistic_landmarker/holistic_landmarker/float16/latest/holistic_landmarker.task";

// --- 그리기 스타일
const POSE_EDGES = [
  {start:16,end:14},{start:14,end:12},{start:15,end:13},{start:13,end:11},
  {start:12,end:11},{start:12,end:24},{start:11,end:23},{start:24,end:23},
  {start:24,end:26},{start:26,end:28},{start:28,end:32},{start:32,end:30},
  {start:23,end:25},{start:25,end:27},{start:27,end:31},{start:31,end:29},
];
const HAND_EDGES = [
  {start:0,end:1},{start:1,end:2},{start:2,end:3},{start:3,end:4},
  {start:0,end:5},{start:5,end:6},{start:6,end:7},{start:7,end:8},
  {start:0,end:9},{start:9,end:10},{start:10,end:11},{start:11,end:12},
  {start:0,end:13},{start:13,end:14},{start:14,end:15},{start:15,end:16},
  {start:0,end:17},{start:17,end:18},{start:18,end:19},{start:19,end:20},
];
const DRAW_POINT = { radius: 2, color: "#ff0000ff", fillColor: "#ffffffff" };
const DRAW_LINE  = { lineWidth: 2, color: "rgba(255, 255, 255, 1)" };

/** =========================
 * 유틸/피처 추출 (수집기와 1:1)
 * ========================= */
function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
function _norm(v) {
  const eps = 1e-7;
  const n = Math.hypot(v[0], v[1], v[2] ?? 0) + eps;
  return [v[0] / n, v[1] / n, (v[2] ?? 0) / n];
}
function _angle_3pts(a, b, c) {
  const ba = [a[0]-b[0], a[1]-b[1], (a[2]??0)-(b[2]??0)];
  const bc = [c[0]-b[0], c[1]-b[1], (c[2]??0)-(b[2]??0)];
  const nba = _norm(ba), nbc = _norm(bc);
  const cosv = clamp(nba[0]*nbc[0] + nba[1]*nbc[1] + nba[2]*nbc[2], -1, 1);
  return (Math.acos(cosv) * 180) / Math.PI;
}
function _get_xyz(lms) {
  if (!lms) return null;
  return lms.map((lm) => {
    // const x = MIRROR_INPUT ? 1 - lm.x : lm.x;
    // return [x, lm.y, lm.z ?? 0];
    return [lm.x, lm.y, lm.z ?? 0];
  });
}
function _shoulder_width(pose) {
  const LSh = 11, RSh = 12;
  const dx = pose[LSh][0] - pose[RSh][0];
  const dy = pose[LSh][1] - pose[RSh][1];
  const dz = (pose[LSh][2] ?? 0) - (pose[RSh][2] ?? 0);
  return Math.hypot(dx, dy, dz) + 1e-7;
}
function _hand_angles_15(hand) {
  if (!hand) return new Array(15).fill(0);
  const p = [0,1,2,3,  0,5,6,7,  0,9,10,11,  0,13,14,15,  0,17,18,19];
  const c = [1,2,3,4,  5,6,7,8,  9,10,11,12, 13,14,15,16,  17,18,19,20];
  const v = p.map((pi, i) => {
    const ci = c[i];
    const vv = [ hand[ci][0]-hand[pi][0], hand[ci][1]-hand[pi][1], (hand[ci][2]??0)-(hand[pi][2]??0) ];
    return _norm(vv);
  });
  const a1 = [0,1,2,  4,5,6,  8,9,10,  12,13,14,  16,17,18];
  const a2 = [1,2,3,  5,6,7,  9,10,11,  13,14,15,  17,18,19];
  const out = [];
  for (let i = 0; i < a1.length; i++) {
    const u = v[a1[i]], w = v[a2[i]];
    const dot = clamp(u[0]*w[0] + u[1]*w[1] + u[2]*w[2], -1, 1);
    out.push((Math.acos(dot) * 180) / Math.PI);
  }
  return out;
}
function extract_features(poseLm, leftLm, rightLm) {
  const pose  = _get_xyz(poseLm);
  let left    = _get_xyz(leftLm);
  let right   = _get_xyz(rightLm);

  let center = [0,0,0], scale = 1.0, pose_n = null;
  if (pose) {
    const N = pose.length;
    center = [
      pose.reduce((s,p)=>s+p[0],0)/N,
      pose.reduce((s,p)=>s+p[1],0)/N,
      pose.reduce((s,p)=>s+(p[2]??0),0)/N,
    ];
    scale  = _shoulder_width(pose);
    pose_n = pose.map((p)=>[(p[0]-center[0])/scale, (p[1]-center[1])/scale, (p[2]-center[2])/scale]);
  }
  if (left)  left  = left .map((p)=>[(p[0]-center[0])/scale, (p[1]-center[1])/scale, (p[2]-center[2])/scale]);
  if (right) right = right.map((p)=>[(p[0]-center[0])/scale, (p[1]-center[1])/scale, (p[2]-center[2])/scale]);

  const angL = _hand_angles_15(left);
  const angR = _hand_angles_15(right);

  const LSh=11,RSh=12, LEl=13,REl=14, LWr=15,RWr=16, LHp=23,RHp=24, Nose=0, LEar=7, REar=8;
  let ang_elbow_L=0, ang_elbow_R=0, ang_shoulder_L=0, ang_shoulder_R=0, head_roll=0, head_yaw=0;

  if (pose_n) {
    ang_elbow_L    = _angle_3pts(pose_n[LSh], pose_n[LEl], pose_n[LWr]);
    ang_elbow_R    = _angle_3pts(pose_n[RSh], pose_n[REl], pose_n[RWr]);
    ang_shoulder_L = _angle_3pts(pose_n[LHp], pose_n[LSh], pose_n[LWr]);
    ang_shoulder_R = _angle_3pts(pose_n[RHp], pose_n[RSh], pose_n[RWr]);
    const dx = pose_n[RSh][0] - pose_n[LSh][0];
    const dy = pose_n[RSh][1] - pose_n[LSh][1];
    head_roll = (Math.atan2(dy, dx) * 180) / Math.PI;
    head_yaw  = Math.abs(pose_n[Nose][0]-pose_n[REar][0]) - Math.abs(pose_n[Nose][0]-pose_n[LEar][0]);
  }

  const feats = [
    ...angL, ...angR,
    ang_elbow_L, ang_elbow_R, ang_shoulder_L, ang_shoulder_R,
    head_roll, head_yaw,
  ];
  while (feats.length < FEAT_DIM) feats.push(0);
  return feats.slice(0, FEAT_DIM).map(v => Number.isFinite(v) ? v : 0);
}
function pushFrame(buf, feat, T, F) {
  if (buf.length >= T * F) buf.splice(0, F);
  buf.push(...feat);
}
function softmax(arr) {
  const max = Math.max(...arr);
  const exps = arr.map(v => Math.exp(v - max));
  const s = exps.reduce((a,b)=>a+b,0) + 1e-9;
  return exps.map(v=>v/s);
}

/** =========================
 * 메인 컴포넌트
 * ========================= */
export default function HolisticONNXTester() {
  const webcamRef = useRef(null);
  const canvasRef = useRef(null);
  const lmRef = useRef(null);       // HolisticLandmarker
  const rafRef = useRef(null);

  const onnxSessionRef = useRef(null);
  const seqBufRef = useRef([]);     // rolling (T*F)
  const frameCntRef = useRef(0);

  // 스무딩(EMA)
  const emaRef = useRef(null);   // Float64Array | null

  // UI 상태
  const [onnxUrl, setOnnxUrl] = useState("/models/gesture_v4.onnx"); // 배포 경로에 맞게 수정
  const [inferReady, setInferReady] = useState(false);
  const [stride, setStride] = useState(1);
  const [emaAlpha, setEmaAlpha] = useState(0.6); // 0.0~1.0 (높을수록 최근 프레임 가중)
  const [threshold, setThreshold] = useState(0.7);

  const [seqFill, setSeqFill] = useState(0);
  const [probs, setProbs] = useState(Array(Object.keys(GESTURE).length).fill(0));
  const [top, setTop] = useState({idx: -1, p: 0});

  // -------- 초기화: Mediapipe + ONNX 세션 --------
  useEffect(() => {
    let running = true;

    async function init() {
      // 1) Holistic
      const vision = await FilesetResolver.forVisionTasks(WASM_ROOT);
      lmRef.current = await HolisticLandmarker.createFromOptions(vision, {
        baseOptions: { modelAssetPath: HOLISTIC_MODEL },
        runningMode: "VIDEO",
        // num_hands: 2,
        // minHandDetectionConfidence: 0.3,
        // minHandPresenceConfidence: 0.3,
        // minTrackingConfidence: 0.5,
      });

      // 2) ONNX
      const session = await ort.InferenceSession.create(onnxUrl, {
        executionProviders: ["wasm"],
        graphOptimizationLevel: "all",
      });
      onnxSessionRef.current = session;
      setInferReady(true);

      // 3) 루프
      const loop = () => {
        if (!running) return;
        const videoEl = webcamRef.current?.video;
        const canvas = canvasRef.current;
        const ctx = canvas?.getContext("2d");
        const lm = lmRef.current;

        if (videoEl && canvas && ctx && lm) {
          if (canvas.width !== videoEl.videoWidth || canvas.height !== videoEl.videoHeight) {
            canvas.width  = videoEl.videoWidth;
            canvas.height = videoEl.videoHeight;
          }
          if (videoEl.readyState >= 2) {
            const ts  = performance.now();
            const res = lm.detectForVideo(videoEl, ts);

            // draw
            ctx.clearRect(0,0,canvas.width,canvas.height);
            const draw = new DrawingUtils(ctx);
            res.poseLandmarks?.forEach((p) => {
              draw.drawLandmarks(p, DRAW_POINT);
              draw.drawConnectors(p, POSE_EDGES, DRAW_LINE);
            });
            res.leftHandLandmarks?.forEach((h) => {
              draw.drawLandmarks(h, DRAW_POINT);
              draw.drawConnectors(h, HAND_EDGES, DRAW_LINE);
            });
            res.rightHandLandmarks?.forEach((h) => {
              draw.drawLandmarks(h, DRAW_POINT);
              draw.drawConnectors(h, HAND_EDGES, DRAW_LINE);
            });

            // features
            const pose  = res.poseLandmarks?.[0] ?? null;
            const left  = res.leftHandLandmarks?.[0] ?? null;
            const right = res.rightHandLandmarks?.[0] ?? null;
            const feat = extract_features(pose, left, right);

            if (feat.length === FEAT_DIM) {
              pushFrame(seqBufRef.current, feat, SEQ_LEN, FEAT_DIM);
            }
            frameCntRef.current += 1;
            const filled = Math.min(Math.floor(seqBufRef.current.length / FEAT_DIM), SEQ_LEN);
            if (filled !== seqFill) setSeqFill(filled);

            // inference
            if (
              inferReady &&
              seqBufRef.current.length === SEQ_LEN * FEAT_DIM &&
              frameCntRef.current % Math.max(1, parseInt(stride,10) || 1) === 0
            ) {
              runInference()
                .catch((e) => {
                  // eslint-disable-next-line no-console
                  console.error("ONNX inference error:", e);
                });
            }
          }
        }
        rafRef.current = requestAnimationFrame(loop);
      };
      loop();
    }

    init();

    return () => {
      running = false;
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      lmRef.current?.close?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onnxUrl, inferReady, stride, emaAlpha, threshold]);

  // -------- ONNX 실행 --------
  const runInference = async () => {
    const session = onnxSessionRef.current;
    if (!session) return;

    // 입력 이름/메타 감지
    const inName  = session.inputNames?.[0] || "input";
    const outName = session.outputNames?.[0] || "output";
    const meta = session.inputMetadata?.[inName];

    const raw = Float32Array.from(seqBufRef.current); // length = T*F
    let inputTensor;
    // 입력 차원 추정: [1,T,F] 또는 [1,1,T,F]
    if (meta && Array.isArray(meta.dimensions)) {
      const dims = meta.dimensions.map(d => (typeof d === "number" && d > 0 ? d : -1));
      if (dims.length === 3) {
        inputTensor = new ort.Tensor("float32", raw, [1, SEQ_LEN, FEAT_DIM]);
      } else if (dims.length === 4) {
        inputTensor = new ort.Tensor("float32", raw, [1, 1, SEQ_LEN, FEAT_DIM]);
      } else {
        // 알 수 없는 경우 기본 [1,T,F]
        inputTensor = new ort.Tensor("float32", raw, [1, SEQ_LEN, FEAT_DIM]);
      }
    } else {
      // 메타 없으면 기본
      inputTensor = new ort.Tensor("float32", raw, [1, SEQ_LEN, FEAT_DIM]);
    }

    const outputs = await session.run({ [inName]: inputTensor });
    const out = outputs[outName] || Object.values(outputs)[0];
    const logits = Array.from(out.data);
    const prob = softmax(logits);

    // EMA 스무딩
    if (!emaRef.current || emaRef.current.length !== prob.length) {
      emaRef.current = Float64Array.from(prob);
    } else {
      const a = Math.min(Math.max(Number(emaAlpha), 0), 1);
      for (let i=0; i<prob.length; i++) {
        emaRef.current[i] = a * prob[i] + (1 - a) * emaRef.current[i];
      }
    }
    const smoothed = Array.from(emaRef.current);
    setProbs(smoothed);

    const { idx, p } = top1(smoothed);
    setTop({ idx, p });
  };

  // -------- Helpers --------
  function top1(arr) {
    let idx = -1, val = -1;
    for (let i=0;i<arr.length;i++) if (arr[i] > val) { val = arr[i]; idx = i; }
    return { idx, p: val };
  }

  // -------- UI --------
  return (
    <div style={{ maxWidth: 900, margin: "0 auto", fontFamily: "system-ui, sans-serif" }}>
      <h2>Holistic ONNX Tester (SEQ_LEN={SEQ_LEN}, FEAT_DIM={FEAT_DIM})</h2>

      <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap", marginBottom: 10 }}>
        <label>
          ONNX URL:
          <input
            type="text"
            value={onnxUrl}
            onChange={(e) => setOnnxUrl(e.target.value)}
            style={{ width: 360, marginLeft: 8 }}
            placeholder="/model/gesture.onnx"
          />
        </label>

        <label>
          STRIDE:
          <input
            type="number"
            value={stride}
            min={1}
            onChange={(e) => setStride(e.target.value)}
            style={{ width: 70, marginLeft: 8 }}
          />
        </label>

        <label title="지수이동평균 계수 (0=느림, 1=즉각)">
          EMA α:
          <input
            type="number" step="0.05" min={0} max={1}
            value={emaAlpha}
            onChange={(e) => setEmaAlpha(parseFloat(e.target.value))}
            style={{ width: 70, marginLeft: 8 }}
          />
        </label>

        <label>
          THRESH:
          <input
            type="number" step="0.05" min={0} max={1}
            value={threshold}
            onChange={(e) => setThreshold(parseFloat(e.target.value))}
            style={{ width: 70, marginLeft: 8 }}
          />
        </label>
      </div>

      <div style={{ position: "relative", width: "min(800px,100%)" }}>
        <Webcam
          ref={webcamRef}
          audio={false}
          mirrored
          videoConstraints={{ width: 640, height: 480, facingMode: "user", frameRate: { ideal: 30, max: 30 } }}
          style={{ width: "100%" }}
        />
        <canvas
          ref={canvasRef}
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none", transform: "scaleX(-1)" }}
        />
      </div>

      <div style={{ marginTop: 8, color: "#444" }}>
        Seq filled: {seqFill}/{SEQ_LEN}
      </div>

      <PredictionsPanel probs={probs} top={top} threshold={threshold} />
    </div>
  );
}

/** =========================
 * 예측 표시 패널 (텍스트 바차트)
 * ========================= */
function PredictionsPanel({ probs, top, threshold }) {
  const entries = Object.entries(GESTURE);
  const topName = top.idx >= 0 ? entries[top.idx][1] : "-";
  const topP    = top.p || 0;

  return (
    <div style={{ marginTop: 14, padding: 12, background: "#0b102033", borderRadius: 10 }}>
      <div style={{ fontWeight: 700, marginBottom: 6 }}>
        Top-1: {topP >= threshold ? topName : "— (below thresh)"}{" "}
        <span style={{ opacity: 0.8 }}>({(topP*100).toFixed(1)}%)</span>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "120px 1fr 60px", gap: 6 }}>
        {entries.map(([k, name], i) => {
          const p = probs[i] || 0;
          return (
            <React.Fragment key={k}>
              <div style={{ textAlign: "right", paddingRight: 8, color: "#000000ff" }}>{name}</div>
              <div style={{ background: "#222", borderRadius: 6, overflow: "hidden" }}>
                <div style={{ width: `${Math.max(2, Math.round(p*100))}%`, height: 16, background: i===top.idx ? "#6cf" : "#7a7a7a" }} />
              </div>
              <div style={{ textAlign: "right", color: "#bbb" }}>{(p*100).toFixed(1)}%</div>
            </React.Fragment>
          );
        })}
      </div>

      <div style={{ marginTop: 8, fontSize: 12, color: "#888" }}>
        ※ ONNX 출력이 로그릿이면 자동으로 softmax 적용됩니다. 클래스 순서는 학습 시 라벨 인덱스와 일치해야 합니다.
      </div>
    </div>
  );
}
