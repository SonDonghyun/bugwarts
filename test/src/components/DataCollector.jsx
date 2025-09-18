// HolisticSequenceCollector.jsx
import React, { useEffect, useRef, useState } from "react";
import Webcam from "react-webcam";
import {
  FilesetResolver,
  HolisticLandmarker,
  DrawingUtils,
} from "@mediapipe/tasks-vision";

/** =========================
 * 설정 (파이썬 수집기와 일치)
 * ========================= */
const SEQ_LEN  = 30;   // 요청하신 길이
const FEAT_DIM = 36;   // 손각도 30 + 팔4 + 머리2
const MIRROR_INPUT = true; // Py: cv2.flip(frame,1)과 분포 일치

const GESTURE = {
  0: "run", 1: "search", 2: "greet", 3: "cold", 4: "bored",
  5: "pray", 6: "think", 7: "cheer", 8: "refuse", 9: "shout",
  10: "sleep", 11: "good", 12: "love", 13: "angry", 14: "listen",
};

const WASM_ROOT =
  "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm";
const HOLISTIC_MODEL =
  "https://storage.googleapis.com/mediapipe-models/holistic_landmarker/holistic_landmarker/float16/latest/holistic_landmarker.task";

export default function HolisticSequenceCollector() {
  const webcamRef  = useRef(null);
  const canvasRef  = useRef(null);
  const lmRef      = useRef(null);     // HolisticLandmarker
  const rafRef     = useRef(null);

  // 순환 시퀀스 버퍼(T×F), 프레임 카운트
  const seqBufRef  = useRef([]);   // 길이 유지: T*F
  const frameCntRef= useRef(0);

  // 수집된 데이터(행 단위: (T*F) + label)
  const rowsRef    = useRef([]);   // 각 원소: Float32Array length = SEQ_LEN*FEAT_DIM + 1

  // UI 상태
  const [classNum, setClassNum]   = useState(5);  // 기본 'pray'
  const [stride, setStride]       = useState(5);
  const [collecting, setCollecting] = useState(false);
  const [seqLenNow, setSeqLenNow] = useState(0);
  const [rows, setRows]           = useState(0);
  const [fileName, setFileName]   = useState(""); // <- 이름 입력값

  // 간단한 스켈레톤(BlazePose 기반 주요 관절 위주)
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

  // 점/선 스타일(점 작게, 선 얇게)
  const DRAW_POINT = { radius: 2, color: "#ff0000ff", fillColor: "#ffffffff" };
  const DRAW_LINE  = { lineWidth: 2, color: "rgba(255, 255, 255, 1)" };

  // 초기화
  useEffect(() => {
    let running = true;
    async function init() {
      const vision = await FilesetResolver.forVisionTasks(WASM_ROOT);
      lmRef.current = await HolisticLandmarker.createFromOptions(vision, {
        baseOptions: { modelAssetPath: HOLISTIC_MODEL },
        runningMode: "LIVE_STREAM",
        num_hands: 2,
        minHandDetectionConfidence: 0.3,
        minHandPresenceConfidence: 0.3,
        minTrackingConfidence: 0.5,
      });

      const loop = () => {
        if (!running) return;

        const videoEl = webcamRef.current?.video;
        const canvas  = canvasRef.current;
        const ctx     = canvas?.getContext("2d");
        const lm      = lmRef.current;

        if (videoEl && canvas && ctx && lm) {
          // 캔버스 크기 동기화
          if (
            canvas.width !== videoEl.videoWidth ||
            canvas.height !== videoEl.videoHeight
          ) {
            canvas.width  = videoEl.videoWidth;
            canvas.height = videoEl.videoHeight;
          }
          if (videoEl.readyState >= 2) {
            const ts  = performance.now();
            const res = lm.detectForVideo(videoEl, ts);

            // 1) 시각화(점: 작게, 선: 얇게; 캔버스는 scaleX(-1)로 미러 표시)
            ctx.clearRect(0, 0, canvas.width, canvas.height);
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

            // 2) 수집 중이면 피처추출 → 시퀀스 버퍼 적재
            if (collecting) {
              const pose  = res.poseLandmarks?.[0] ?? null;
              const left  = res.leftHandLandmarks?.[0] ?? null;
              const right = res.rightHandLandmarks?.[0] ?? null;
              const feats = extract_features(pose, left, right); // (36)

              if (feats.length === FEAT_DIM) {
                pushFrame(seqBufRef.current, feats, SEQ_LEN, FEAT_DIM);
              }
              frameCntRef.current += 1;
              setSeqLenNow(Math.min(Math.floor(seqBufRef.current.length / FEAT_DIM), SEQ_LEN));

              // 3) 버퍼가 가득 찼고, STRIDE 간격이 맞으면 1행 저장
              const strideNum = Math.max(1, Number.parseInt(stride, 10) || 1);
              if (
                seqBufRef.current.length === SEQ_LEN * FEAT_DIM &&
                frameCntRef.current % strideNum === 0
              ) {
                const row = new Float32Array(SEQ_LEN * FEAT_DIM + 1);
                // T*F
                for (let i = 0; i < SEQ_LEN * FEAT_DIM; i++) {
                  row[i] = seqBufRef.current[i];
                }
                // label at last
                row[SEQ_LEN * FEAT_DIM] = classNum;
                rowsRef.current.push(row);
                setRows(rowsRef.current.length);
              }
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
  }, [collecting, stride, classNum]);

  // 안전한 파일명으로 정제
  const sanitizeFileName = (s) =>
    (s || "")
      .trim()
      .replace(/[^\w\-]+/g, "_")
      .slice(0, 80) || "noname";

  // CSV 다운로드 (파이썬과 동일한 형식: 콤마 구분, 헤더 없음)
  const downloadCsv = () => {
    if (!rowsRef.current.length) return;

    // Float32 → 문자열 CSV
    let lines = [];
    for (const row of rowsRef.current) {
      lines.push(Array.from(row).join(","));
    }
    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);

    const safeName = sanitizeFileName(fileName);
    const filename = `data_gesture_${GESTURE[classNum]}_${safeName}.csv`;

    a.download = filename;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const resetAll = () => {
    seqBufRef.current.length = 0;
    frameCntRef.current = 0;
    rowsRef.current.length = 0;
    setRows(0);
    setSeqLenNow(0);
  };

  return (
    <div style={{ maxWidth: 900, margin: "0 auto", fontFamily: "sans-serif" }}>
      <h2>Holistic Sequence Collector (SEQ_LEN={SEQ_LEN}, FEAT_DIM={FEAT_DIM})</h2>

      {/* 컨트롤 패널 */}
      <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap", marginBottom: 10 }}>
        <label>
          Class:
          <select
            value={classNum}
            onChange={(e) => setClassNum(parseInt(e.target.value, 10))}
            style={{ marginLeft: 8 }}
          >
            {Object.entries(GESTURE).map(([k, v]) => (
              <option key={k} value={k}>{k} — {v}</option>
            ))}
          </select>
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

        <label>
          Name:
          <input
            type="text"
            value={fileName}
            onChange={(e) => setFileName(e.target.value)}
            placeholder="예: subject01_takeA"
            style={{ width: 200, marginLeft: 8 }}
          />
        </label>

        <button
          onClick={() => setCollecting((p) => !p)}
          style={{ padding: "6px 12px", fontWeight: 600 }}
        >
          {collecting ? "⏸ Stop" : "⏺ Start"}
        </button>

        <button onClick={downloadCsv} disabled={!rows} style={{ padding: "6px 12px" }}>
          ⬇ Download CSV ({rows} rows)
        </button>

        <button onClick={resetAll} style={{ padding: "6px 12px" }}>
          ♻ Reset
        </button>
      </div>

      {/* 미러 보기용 비디오 + 랜드마크 오버레이 */}
      <div style={{ position: "relative", width: "min(800px, 100%)" }}>
        <Webcam
          ref={webcamRef}
          audio={false}
          mirrored
          videoConstraints={{
            width: 640,
            height: 480,
            facingMode: "user",
            frameRate: { ideal: 30, max: 30 },
          }}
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
            transform: "scaleX(-1)", // 보기 일관성
          }}
        />
      </div>

      <div style={{ marginTop: 10, color: "#444" }}>
        Seq filled: {seqLenNow}/{SEQ_LEN} &nbsp;|&nbsp; Saved rows: {rows}
      </div>
      <div style={{ marginTop: 6, fontSize: 12, color: "#777" }}>
        ※ 파이썬 수집기와 동일한 피처(손가락 각도 30 + 팔 4 + 머리 2)를 사용
      </div>
    </div>
  );
}

/* =======================
 *  파이썬 extract_features 포팅 (1:1)
 *  (손각도 15×2 + 팔4 + 머리2 = 36D)
 * ======================= */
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
    const x = MIRROR_INPUT ? 1 - lm.x : lm.x; // Py flip과 일치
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

// (T,F) 유지
function pushFrame(buf, feat, T, F) {
  if (buf.length >= T * F) buf.splice(0, F);
  buf.push(...feat);
}
