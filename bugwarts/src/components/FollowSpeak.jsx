import './followSpeak.css';

function FollowSpeak({ sentence }) {
  if (!sentence) return null; // sentence가 없으면 아무것도 안뜸
  return (
    <div className="FollowSpeak-container">
      <div className="FollowSpeak-card">
        <div className="FollowSpeak-content">
          <div className="FollowSpeak-Title">따라 읽어 봅시다</div>
          <div className="FollowSpeak-Sentence">{sentence}</div>
        </div>
      </div>
    </div>
  );
}

export default FollowSpeak;
