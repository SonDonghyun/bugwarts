import './homeModal.css';
import DottedCard from '../components/dottedCard';

function homeModal() {
  return (
    <div className="homeModal-container">
      <DottedCard
        width={'700px'}
        height={'320px'}
        bgColor={'#FFFFFF'}
        borderColor={'#000000'}
      >
        <div className="homeModal-Title">로그인이 필요한 활동입니다</div>
        <button className="homeModal-Btn">로그인</button>
      </DottedCard>
    </div>
  );
}

export default homeModal;
