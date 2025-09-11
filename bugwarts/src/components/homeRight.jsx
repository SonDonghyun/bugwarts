import './homeRight.css';
import DottedCard from './dottedCard.jsx';
import SearchBox from './searchBox.jsx';

function homeRight() {
  return (
    <div className="hR-container">
      <div className="hR-Left">
        <div className="hR-Left-Top">
          <DottedCard
            width={'97%'}
            height={'94%'}
            bgColor={'#FFDA0E'}
            borderColor={'#DC0527'}
          ></DottedCard>
        </div>
        <div className="hR-Left-Bottom">
          <DottedCard
            width={'97%'}
            height={'91%'}
            bgColor={'#023F86'}
            borderColor={'#FFFFFF'}
          ></DottedCard>
        </div>
      </div>

      <div className="hR-Right">
        <div className="hR-Right-SearchBox">
          <SearchBox />
        </div>
        <div className="hR-Right-Card">
          <DottedCard
            width={'100%'}
            height={'95%'}
            bgColor={'#F9E4B7'}
            borderColor={'#ED6F00'}
          ></DottedCard>
        </div>
      </div>
    </div>
  );
}

export default homeRight;
