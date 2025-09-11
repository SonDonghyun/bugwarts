import './homeRight.css';
import DottedCard from './dottedCard.jsx';
import SearchBox from './searchBox.jsx';
import Board from './board.jsx';
import HomeMyLibrary from './HomeMyLibrary.jsx';
import HomeChar from './HomeChar.jsx';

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
          >
            <div className="board">
              <Board />
            </div>
          </DottedCard>
        </div>
        <div className="hR-Left-Bottom">
          <DottedCard
            width={'97%'}
            height={'91%'}
            bgColor={'#023F86'}
            borderColor={'#FFFFFF'}
          >
            <HomeMyLibrary />
          </DottedCard>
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
          >
            <div className="homeChar">
              <HomeChar />
            </div>
          </DottedCard>
        </div>
      </div>
    </div>
  );
}

export default homeRight;
