import React, { useRef, useEffect } from 'react';
import './MouseEffect.css';

export default function MouseTrailLine() {
  const canvasRef = useRef(null);
  const trailRef = useRef([]); // state 대신 ref 사용

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');

    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    handleResize();
    window.addEventListener('resize', handleResize);

    const handleMouseMove = (e) => {
      const now = Date.now();
      trailRef.current.push({ x: e.clientX, y: e.clientY, time: now });
    };
    window.addEventListener('mousemove', handleMouseMove);

    let animationFrameId;
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const now = Date.now();
      // 1초 이상 지난 점 제거
      trailRef.current = trailRef.current.filter((p) => now - p.time < 1000);

      if (trailRef.current.length > 1) {
        ctx.beginPath();
        ctx.moveTo(trailRef.current[0].x, trailRef.current[0].y);
        for (let i = 1; i < trailRef.current.length; i++) {
          ctx.lineTo(trailRef.current[i].x, trailRef.current[i].y);
        }
        ctx.strokeStyle = 'yellow';
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        ctx.stroke();
      }

      animationFrameId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return <canvas ref={canvasRef} className="mouse-trail-canvas" />;
}
