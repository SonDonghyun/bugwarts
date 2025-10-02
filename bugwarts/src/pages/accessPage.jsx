import { useEffect, useRef } from "react";
import { useNavigate,  } from "react-router-dom";
import { useAuthStore } from '../stores/useAuthStore';

export default function AccessPage() {
    const refreshToken = useAuthStore((s) => s.refreshToken); // RT → AT 갱신
    const navigate = useNavigate();
    const ran = useRef(false); // StrictMode 중복 실행 방지
  
    useEffect(() => {
      if (ran.current) return;
      ran.current = true;
  
      (async () => {
        try {
          await refreshToken();          // RT 쿠키로 AT 1회 갱신
          navigate("/", { replace: true }); // 히스토리 정리하면서 이동
        } catch {
          navigate("/login", { replace: true });
        }
      })();
    }, [refreshToken]);
  
    return <div style={{ padding: 16 }}>접속 준비 중…</div>;
  }