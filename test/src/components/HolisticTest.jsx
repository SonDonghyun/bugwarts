// HolisticWebcam.jsx
import React, { useEffect, useRef } from "react";
import Webcam from "react-webcam";
import {
  FilesetResolver,
  HolisticLandmarker,
  DrawingUtils,
} from "@mediapipe/tasks-vision";

const WASM_ROOT =
  "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm";
const MODEL_URL =
  "https://storage.googleapis.com/mediapipe-models/holistic_landmarker/holistic_landmarker/float16/latest/holistic_landmarker.task";

export default function HolisticWebcam() {
  const webcamRef = useRef(null);
  const canvasRef = useRef(null);
  const landmarkerRef = useRef(null);
  const rafRef = useRef(null);

  useEffect(() => {
    let running = true;

    async function init() {
      // 1) WASM & 모델 로드
      const vision = await FilesetResolver.forVisionTasks(WASM_ROOT);
      landmarkerRef.current = await HolisticLandmarker.createFromOptions(vision, {
        baseOptions: { modelAssetPath: MODEL_URL },
        runningMode: "VIDEO",
      });

      // 2) 루프
      const loop = () => {
        if (!running) return;

        const videoEl = webcamRef.current?.video;
        const canvas = canvasRef.current;
        const ctx = canvas?.getContext("2d");
        const lm = landmarkerRef.current;

        if (videoEl && canvas && ctx && lm) {
          // 비디오 준비되면 캔버스 크기 동기화
          if (
            canvas.width !== videoEl.videoWidth ||
            canvas.height !== videoEl.videoHeight
          ) {
            canvas.width = videoEl.videoWidth;
            canvas.height = videoEl.videoHeight;
          }

          if (videoEl.readyState >= 2) {
            const ts = performance.now();
            const result = lm.detectForVideo(videoEl, ts);

            // 그리기
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            const draw = new DrawingUtils(ctx);

            result.faceLandmarks?.forEach((face) => draw.drawLandmarks(face));
            result.poseLandmarks?.forEach((pose) => draw.drawLandmarks(pose));
            result.leftHandLandmarks?.forEach((hand) => draw.drawLandmarks(hand));
            result.rightHandLandmarks?.forEach((hand) => draw.drawLandmarks(hand));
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
      // react-webcam이 언마운트 시 스트림을 정리하지만, 확실히 하려면 아래 주석 해제
      // const stream = webcamRef.current?.stream;
      // stream?.getTracks()?.forEach((t) => t.stop());
    };
  }, []);

  return (
    <div style={{ position: "relative", width: "min(800px, 100%)" }}>
      <Webcam
        ref={webcamRef}
        audio={false}
        mirrored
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
          // 비디오가 mirrored면 캔버스도 동일하게 반전
          transform: "scaleX(-1)",
        }}
      />
    </div>
  );
}
