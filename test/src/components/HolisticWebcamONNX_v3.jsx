// HolisticWebcamONNX_v3.jsx
import React, { useEffect, useRef, useState } from "react";
import Webcam from "react-webcam";
import {
  FilesetResolver,
  HolisticLandmarker,
  DrawingUtils,
} from "@mediapipe/tasks-vision";
import * as ort from "onnxruntime-web";

// ===== 설정 (당신의 파이썬 스크립트와 동일) ===== 
const SEQ_LEN = 45;
const FEAT_DIM = 36;
const SMOOTH_N = 5;
const THRESHOLD = 0.7; // 파이썬과 동일

const LABELS = {
  0: "run", 1: "search", 2: "greet", 3: "cold", 4: "bored",
  5: "pray", 6: "think", 7: "cheer", 8: "refuse", 9: "shout",
  10: "sleep", 11: "good", 12: "love", 13: "angry", 14: "listen",
};

const WASM_ROOT =
  "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm";
const HOLISTIC_MODEL =
  "https://storage.googleapis.com/mediapipe-models/holistic_landmarker/holistic_landmarker/float16/latest/holistic_landmarker.task";
const ORT_MODEL = "/models/gesture.onnx";

// 파이썬에서 cv2.flip(frame,1) 했던 것과 동일하게 만들기 위해,
// 좌표계에서 x를 뒤집음 (x -> 1-x)
const MIRROR_INPUT = true;

export default function HolisticWebcamONNX_v3() {
  const webcamRef = useRef(null);
  const canvasRef = useRef(null);
  const landmarkerRef = useRef(null);
  const rafRef = useRef(null);
  const sessionRef = useRef(null);

  // 버퍼
  const seqRef = useRef([]);           // (T*F)
  const probsHistRef = useRef([]);     // 최근 N회 확률
  const lastInferRef = useRef(0);
  const pendingRef = useRef(false);

  // UI
  const [label, setLabel] = useState("-");
  const [score, setScore] = useState(0);

  useEffect(() => {
    let running = true;

    async function init() {
      // 1) onnxruntime-web 준비
      ort.env.wasm.wasmPaths =
        "https://cdn.jsdelivr.net/npm/onnxruntime-web@latest/dist/";
      sessionRef.current = await ort.InferenceSession.create(ORT_MODEL, {
        executionProviders: ["wasm"], // 우선 WASM (LSTM 완전 지원)
      });

      // 2) MediaPipe Holistic 로드
      const vision = await FilesetResolver.forVisionTasks(WASM_ROOT);
      landmarkerRef.current = await HolisticLandmarker.createFromOptions(vision, {
        baseOptions: { modelAssetPath: HOLISTIC_MODEL },
        runningMode: "VIDEO",
      });

      // 3) 루프
      const loop = () => {
        if (!running) return;

        const videoEl = webcamRef.current?.video;
        const canvas = canvasRef.current;
        const ctx = canvas?.getContext("2d");
        const lm = landmarkerRef.current;

        if (videoEl && canvas && ctx && lm) {
          // 캔버스 크기 동기화
          if (
            canvas.width !== videoEl.videoWidth ||
            canvas.height !== videoEl.videoHeight
          ) {
            canvas.width = videoEl.videoWidth;
            canvas.height = videoEl.videoHeight;
          }

          if (videoEl.readyState >= 2) {
            const ts = performance.now();
            const res = lm.detectForVideo(videoEl, ts);

            // (A) 가시화 (점만)
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            const draw = new DrawingUtils(ctx);
            res.poseLandmarks?.forEach((p) => draw.drawLandmarks(p));
            res.leftHandLandmarks?.forEach((h) => draw.drawLandmarks(h));
            res.rightHandLandmarks?.forEach((h) => draw.drawLandmarks(h));
            res.faceLandmarks?.forEach((f) => draw.drawLandmarks(f));

            // (B) 1프레임 → 36D 피처 (파이썬과 동일)
            const pose = res.poseLandmarks?.[0] ?? null;    // 33점
            const left = res.leftHandLandmarks?.[0] ?? null; // 21점
            const right = res.rightHandLandmarks?.[0] ?? null;

            const feats = extract_features(pose, left, right);
            if (feats.length === FEAT_DIM) {
              pushFrame(seqRef.current, feats, SEQ_LEN, FEAT_DIM);
            }

            // (C) 시퀀스가 꽉 차면 ONNX 추론 + 스무딩
            const now = Date.now();
            if (
              seqRef.current.length === SEQ_LEN * FEAT_DIM &&
              !pendingRef.current &&
              now - lastInferRef.current >= 300 &&
              sessionRef.current
            ) {
              pendingRef.current = true;
              lastInferRef.current = now;

              runOrt(seqRef.current, sessionRef.current).then((probs) => {
                probsHistRef.current.push(probs);
                if (probsHistRef.current.length > SMOOTH_N)
                  probsHistRef.current.shift();

                const avg = avgVec(probsHistRef.current);
                const idx = argmax(avg);
                const sc = avg[idx];

                if (sc >= THRESHOLD) {
                  setLabel(LABELS[idx] ?? String(idx));
                  setScore(sc);
                } else {
                  setLabel("unsure");
                  setScore(sc);
                }
              }).finally(() => (pendingRef.current = false));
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
      landmarkerRef.current?.close?.();
    };
  }, []);

  return (
    <div style={{ position: "relative", width: "min(800px, 100%)" }}>
      <Webcam
        ref={webcamRef}
        audio={false}
        mirrored   // 보기만 미러, 추론은 좌표에서 x->1-x로 보정
        videoConstraints={{ width: 640, height: 480, facingMode: "user" }}
        style={{ width: "100%" }}
      />
      <canvas
        ref={canvasRef}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          pointerEvents: "none",
          transform: "scaleX(-1)", // 비디오와 동일
        }}
      />
      <div style={{ marginTop: 12, fontSize: 18, fontWeight: 600 }}>
        {label} <span style={{ color: "#999", marginLeft: 8 }}>
          ({(score * 100).toFixed(1)}%)
        </span>
      </div>
    </div>
  );
}

/* =======================
   파이썬 extract_features 포팅 (1:1)
   ======================= */

// 벡터 정규화
function _norm(v) {
  const eps = 1e-7;
  const n = Math.hypot(v[0], v[1], v[2] ?? 0) + eps;
  return [v[0] / n, v[1] / n, (v[2] ?? 0) / n];
}

// cos^-1(dot(nv1, nv2))
function _angle_3pts(a, b, c) {
  const ba = [a[0] - b[0], a[1] - b[1], (a[2] ?? 0) - (b[2] ?? 0)];
  const bc = [c[0] - b[0], c[1] - b[1], (c[2] ?? 0) - (b[2] ?? 0)];
  const nba = _norm(ba), nbc = _norm(bc);
  const cosv = clamp(nba[0]*nbc[0] + nba[1]*nbc[1] + nba[2]*nbc[2], -1, 1);
  return (Math.acos(cosv) * 180) / Math.PI;
}

function clamp(x, a, b){ return Math.max(a, Math.min(b, x)); }

// landmarks -> [[x,y,z], ...]
function _get_xyz(lms) {
  if (!lms) return null;
  const arr = lms.map((lm) => {
    const x = MIRROR_INPUT ? 1 - lm.x : lm.x; // pytorch 코드의 좌우반전과 일치
    return [x, lm.y, lm.z ?? 0];
  });
  return arr; // float[]
}

function _shoulder_width(pose) {
  const LSh = 11, RSh = 12;
  const dx = pose[LSh][0] - pose[RSh][0];
  const dy = pose[LSh][1] - pose[RSh][1];
  const dz = (pose[LSh][2] ?? 0) - (pose[RSh][2] ?? 0);
  return Math.hypot(dx, dy, dz) + 1e-7;
}

// (21,3) -> (15,) 손가락 각도 (파이썬과 동일 인덱싱)
function _hand_angles_15(hand) {
  if (!hand) return new Array(15).fill(0);

  // p,c 쌍으로 20개 벡터
  const p = [0,1,2,3,  0,5,6,7,  0,9,10,11,  0,13,14,15,  0,17,18,19];
  const c = [1,2,3,4,  5,6,7,8,  9,10,11,12, 13,14,15,16,  17,18,19,20];

  const v = p.map((pi, i) => {
    const ci = c[i];
    const vv = [
      hand[ci][0] - hand[pi][0],
      hand[ci][1] - hand[pi][1],
      (hand[ci][2] ?? 0) - (hand[pi][2] ?? 0),
    ];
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

// 1프레임 -> (36,)
function extract_features(poseLm, leftLm, rightLm) {
  const pose = _get_xyz(poseLm);
  let left  = _get_xyz(leftLm);
  let right = _get_xyz(rightLm);

  let center = [0,0,0], scale = 1.0, pose_n = null;
  if (pose) {
    // 중심: 전체 포즈 평균
    const N = pose.length;
    center = [
      pose.reduce((s,p)=>s+p[0],0)/N,
      pose.reduce((s,p)=>s+p[1],0)/N,
      pose.reduce((s,p)=>s+(p[2]??0),0)/N,
    ];
    scale = _shoulder_width(pose);
    pose_n = pose.map((p)=>[(p[0]-center[0])/scale, (p[1]-center[1])/scale, (p[2]-center[2])/scale]);
  }
  if (left) left = left .map((p)=>[(p[0]-center[0])/scale, (p[1]-center[1])/scale, (p[2]-center[2])/scale]);
  if (right) right = right.map((p)=>[(p[0]-center[0])/scale, (p[1]-center[1])/scale, (p[2]-center[2])/scale]);

  const angL = _hand_angles_15(left);
  const angR = _hand_angles_15(right);

  // 팔/머리 (파이썬 인덱스 동일)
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

    head_yaw = Math.abs(pose_n[Nose][0] - pose_n[REar][0]) -
               Math.abs(pose_n[Nose][0] - pose_n[LEar][0]);
  }

  const feats = [
    ...angL, ...angR,
    ang_elbow_L, ang_elbow_R, ang_shoulder_L, ang_shoulder_R,
    head_roll, head_yaw,
  ];
  // 길이 보장
  while (feats.length < FEAT_DIM) feats.push(0);
  return feats.slice(0, FEAT_DIM).map((v) => Number.isFinite(v) ? v : 0);
}

// 시퀀스 버퍼: (T,F) 유지
function pushFrame(buf, feat, T, F) {
  if (buf.length >= T * F) buf.splice(0, F);
  buf.push(...feat);
}

// ONNX 추론
async function runOrt(sequence, session) {
  const inputName = session.inputNames?.[0] || "input";
  const outputName = session.outputNames?.[0] || "logits";
  const tensor = new ort.Tensor("float32", Float32Array.from(sequence), [1, SEQ_LEN, FEAT_DIM]);
  const out = await session.run({ [inputName]: tensor });
  const logits =
    out[outputName]?.data || out[Object.keys(out)[0]].data;
  return softmax(Array.from(logits));
}

// 유틸
function softmax(a) {
  const m = Math.max(...a);
  const ex = a.map((v) => Math.exp(v - m));
  const s = ex.reduce((x,y)=>x+y,0);
  return ex.map((v) => v / s);
}
function argmax(a){ let m=-Infinity, idx=-1; for(let i=0;i<a.length;i++){ if(a[i]>m){m=a[i]; idx=i;} } return idx; }
function avgVec(arr){ const n=arr.length, C=arr[0].length; const out=new Array(C).fill(0); for(const v of arr){ for(let i=0;i<C;i++) out[i]+=v[i]; } for(let i=0;i<C;i++) out[i]/=n; return out; }
