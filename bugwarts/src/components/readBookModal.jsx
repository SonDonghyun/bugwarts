import './readBookModal.css';
import DottedCard from '../components/dottedCard';

function readBookModal({ children }) {
  return (
    <div className="readBookModal-container">
      <DottedCard
        width={'100%'}
        height={'100%'}
        bgColor={'#F9E4B7'}
        borderColor={'#ED6F00'}
      >
        {children}
      </DottedCard>
    </div>
  );
}

export default readBookModal;
