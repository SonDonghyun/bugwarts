import './followModal.css';
import DottedCard from './dottedCard';

const POSE_ASSETS = {
  '부탁하다': '/interactions/pray.png',
  '기도하다': '/interactions/pray.png',
  '달리다': '/interactions/greet.gif',
  '상상하다': '/interactions/think.png',
  '생각하다': '/interactions/think.png',
  '힘을 내다': '/interactions/cheer.png',
  '건강하다': '/interactions/cheer.png',
  '거절하다': '/interactions/refuse.png',
  '싫다': '/interactions/refuse.png',
  '외치다': '/interactions/shout.png',
  '말하다': '/interactions/shout.png',
  '찾다': '/interactions/greet.gif',
  '자다': '/interactions/sleep.png',
  '만나다': '/interactions/greet.gif',
  '인사하다': '/interactions/greet.gif',
  '좋다': '/interactions/good.png',
  '사랑하다': '/interactions/love.png',
  '춥다': '/interactions/greet.gif',
  '무섭다': '/interactions/greet.gif',
  '지루하다': '/interactions/greet.gif',
  '졸리다': '/interactions/greet.gif',
  '화나다': '/interactions/angry.png',
  '듣다': '/interactions/listen.png',
};

function FollowModal({ interaction = [] }) {
  const first = interaction?.[0];
  const action = first?.action;
  const poseSrc = action ? POSE_ASSETS[action] : null;

  return (
    <div className="followModal-wrapper">
      <DottedCard
        width="100%"
        height="100%"
        bgColor="#023F86"
        borderColor="#FFFFFF"
      >
        <div className="followModal-title">따라 해볼까요?</div>
        <div className="followModal-Content">
          {poseSrc ? (
            <>
              <img src={poseSrc} alt={action} className="followModal-pose" />
              <p>{action}</p>
            </>
          ) : (
            <p>따라 할 동작이 없어요.</p>
          )}
        </div>
      </DottedCard>
    </div>
  );
}

export default FollowModal;
