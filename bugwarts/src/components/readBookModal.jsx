import './readBookModal.css';
import DottedCard from '../components/dottedCard';

function readBookModal({ children, selectedAac }) {
  return (
    <div className="readBookModal-container">
      <DottedCard
        width={'100%'}
        height={'100%'}
        bgColor={'#F9E4B7'}
        borderColor={'#ED6F00'}
      >
        <div className="readBookModal-inner">
          {/* 왼쪽: 선택한 AAC */}
          <div className="readBookModal-left">
            {selectedAac && (
              <img src={selectedAac.url} alt={selectedAac.name || 'AAC'} />
            )}
          </div>

          {/* 오른쪽: children */}
          <div className="readBookModal-right">{children}</div>
        </div>
      </DottedCard>
    </div>
  );
}

export default readBookModal;
