import React, { useEffect, useRef, useState } from "react";
import Webcam from "react-webcam";
import * as ort from "onnxruntime-web";
import { FilesetResolver, HolisticLandmarker } from "@mediapipe/tasks-vision";

// ===== 설정 =====
const SEQ_LEN = 45;
const FEAT_DIM = 36;
const MIRROR_INPUT = false;
const WASM_ROOT =
  "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm";
const HOLISTIC_MODEL =
  "https://storage.googleapis.com/mediapipe-models/holistic_landmarker/holistic_landmarker/float16/latest/holistic_landmarker.task";
const onnxUrl = "/ai/gesture_v4.onnx";
const stride = 1;
const emaAlpha = 0.6;
const threshold = 0.7;

const GESTURE = {
  0: "run", 1: "search", 2: "greet", 3: "cold", 4: "bored",
  5: "pray", 6: "think", 7: "cheer", 8: "refuse", 9: "shout",
  10: "sleep", 11: "good", 12: "love", 13: "angry", 14: "listen",
};

// ===== 유틸(기존 그대로) =====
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
    const x = MIRROR_INPUT ? 1 - lm.x : lm.x;
    return [x, lm.y, lm.z ?? 0];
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
  const c = [1,2,3,4,  5,6,7,8,  9,10,11,12,  13,14,15,16,  17,18,19,20];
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

// =========================
// 메인: UI 없이 추론만, 결과는 onResult로 상위 전달
// =========================
export default function PoseDetector({ onResult, disabled = false }) {
  const webcamRef = useRef(null);
  const lmRef = useRef(null);
  const rafRef = useRef(null);
  const onnxSessionRef = useRef(null);
  const seqBufRef = useRef([]);
  const frameCntRef = useRef(0);
  const emaRef = useRef(null);
  const disabledRef = useRef(disabled);

  const [inferReady, setInferReady] = useState(false);

  useEffect(() => {
    let running = true;

    async function init() {
      const vision = await FilesetResolver.forVisionTasks(WASM_ROOT);
      lmRef.current = await HolisticLandmarker.createFromOptions(vision, {
        baseOptions: { modelAssetPath: HOLISTIC_MODEL },
        runningMode: "VIDEO",
      });

      onnxSessionRef.current = await ort.InferenceSession.create(onnxUrl, {
        executionProviders: ["wasm"],
        graphOptimizationLevel: "all",
      });
      setInferReady(true);

      const loop = () => {
        if (!running) return;
        const videoEl = webcamRef.current?.video;
        const lm = lmRef.current;

        if (disabledRef.current) {
          seqBufRef.current.length = 0;
          frameCntRef.current = 0;
        }

        if (videoEl && lm && videoEl.readyState >= 2 && !disabledRef.current) {
          const ts = performance.now();
          const res = lm.detectForVideo(videoEl, ts);

          const pose  = res.poseLandmarks?.[0] ?? null;
          const left  = res.leftHandLandmarks?.[0] ?? null;
          const right = res.rightHandLandmarks?.[0] ?? null;

          const feat = extract_features(pose, right, left);
          if (feat.length === FEAT_DIM) pushFrame(seqBufRef.current, feat, SEQ_LEN, FEAT_DIM);
          frameCntRef.current += 1;

          if (
            inferReady &&
            seqBufRef.current.length === SEQ_LEN * FEAT_DIM &&
            frameCntRef.current % Math.max(1, parseInt(stride,10) || 1) === 0
          ) {
            runInference().catch(() => {});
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
  }, [inferReady]);

  useEffect(() => {
    disabledRef.current = disabled;
    if (disabled) {
      seqBufRef.current.length = 0;
      frameCntRef.current = 0;
      emaRef.current = null;
    }
  }, [disabled]);

  const runInference = async () => {
    const session = onnxSessionRef.current;
    if (!session || disabledRef.current) return;

    const inName  = session.inputNames?.[0] || "input";
    const outName = session.outputNames?.[0] || "output";
    const meta = session.inputMetadata?.[inName];

    const raw = Float32Array.from(seqBufRef.current);
    let inputTensor;
    if (meta && Array.isArray(meta.dimensions)) {
      const dims = meta.dimensions.map(d => (typeof d === "number" && d > 0 ? d : -1));
      if (dims.length === 3) {
        inputTensor = new ort.Tensor("float32", raw, [1, SEQ_LEN, FEAT_DIM]);
      } else if (dims.length === 4) {
        inputTensor = new ort.Tensor("float32", raw, [1, 1, SEQ_LEN, FEAT_DIM]);
      } else {
        inputTensor = new ort.Tensor("float32", raw, [1, SEQ_LEN, FEAT_DIM]);
      }
    } else {
      inputTensor = new ort.Tensor("float32", raw, [1, SEQ_LEN, FEAT_DIM]);
    }

    const outputs = await session.run({ [inName]: inputTensor });
    const out = outputs[outName] || Object.values(outputs)[0];
    const logits = Array.from(out.data);
    const prob = softmax(logits);

    // EMA
    if (!emaRef.current || emaRef.current.length !== prob.length) {
      emaRef.current = Float64Array.from(prob);
    } else {
      const a = Math.min(Math.max(Number(emaAlpha), 0), 1);
      for (let i=0; i<prob.length; i++) {
        emaRef.current[i] = a * prob[i] + (1 - a) * emaRef.current[i];
      }
    }
    const smoothed = Array.from(emaRef.current);

    // top1 + threshold
    let idx = -1, val = -1;
    for (let i=0;i<smoothed.length;i++) if (smoothed[i] > val) { val = smoothed[i]; idx = i; }
    const passed = idx >= 0 && val >= threshold;
    const resultIdx = passed ? idx : -1;

    // 상위로 전달 (기존과 동일하게 +1 보정)
    onResult?.({ idx: resultIdx + 1 });
  };

  // 화면엔 아무것도 안 보이게(비디오는 숨김 처리로만 유지)
  return (
    <Webcam
      ref={webcamRef}
      audio={false}
      mirrored
      style={{ width: 0, height: 0, opacity: 0, position: "absolute", pointerEvents: "none" }}
      videoConstraints={{ width: 640, height: 480, facingMode: "user", frameRate: { ideal: 30, max: 30 } }}
    />
  );
}
