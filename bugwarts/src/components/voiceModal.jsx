import { useState } from 'react';
import './voiceModal.css';

function VoiceModal() {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="voiceModal-wrapper" onClick={() => setExpanded(!expanded)}>
      {/* 이미지 박스: 클릭 시 배경색 변경 */}
      <div className={`voiceModal-container ${expanded ? 'expanded' : ''}`}>
        <img src="src/assets/voice.png" alt="voice" className="voice-icon" />
      </div>

      {/* 밑박스: 왼쪽으로 확장 */}
      <div className={`voiceModal-bg ${expanded ? 'expanded' : ''}`} />
    </div>
  );
}

export default VoiceModal;
