import './readBookModal.css';
import DottedCard from '../components/dottedCard';
import Lottie  from 'react-lottie-player';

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
          {/* <div className="readBookModal-left">
            {selectedAac && (
              <img src={selectedAac.url} alt={selectedAac.name || 'AAC'} />
            )}
          </div> */}
           <div className="readBookModal-left">
            {selectedAac?.url && (
              <img
                src={selectedAac.url}
                alt={selectedAac.name || 'AAC'}
                style={{ maxWidth: '150px', maxHeight: '150px' }}
              />
            )}
          </div>

          {/* 오른쪽: children */}
          {/* <div className="readBookModal-right">{children}</div>
        </div> */}
        <div className="readBookModal-right">
            {selectedAac?.lottie && (
              <Lottie
                loop
                play
                src={selectedAac.lottie}
                style={{ width: 200, height: 200 }}
              />
            )}
          </div>
        </div>
      </DottedCard>
    </div>
  );
}

export default readBookModal;
