import './followModal.css';
import DottedCard from './dottedCard';

function followModal() {
  return (
    <div className="followModal-wrapper">
      <DottedCard
        width={'100%'}
        height={'100%'}
        bgColor={'#023F86'}
        borderColor={'#FFFFFF'}
      >
        <div className="followModal-title">따라 해볼까요?</div>
        <div className="followModal-Content"></div>
      </DottedCard>
    </div>
  );
}

export default followModal;
