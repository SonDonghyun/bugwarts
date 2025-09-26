import './homeRight.css';
import DottedCard from './dottedCard.jsx';
import SearchBox from './searchBox.jsx';
import Board from './board.jsx';
import HomeMyLibrary from './HomeMyLibrary.jsx';
import HomeChar from './HomeChar.jsx';
import React, { useState } from 'react';
import rocket1 from '../assets/rocket.png';

function homeRight() {
  const [clicked, setClicked] = useState(false);

  const handleClick = () => {
    setClicked(true);
    setTimeout(() => setClicked(false), 600); // 애니메이션 끝나면 원상복귀
  };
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
      <div className="home-rocket" onClick={handleClick}>
        <img
          src={rocket1}
          alt="rocket"
          style={{
            animation: clicked
              ? 'rocket-click 0.6s ease forwards'
              : 'rocket-float 2s ease-in-out infinite',
          }}
        />
      </div>
    </div>
  );
}

export default homeRight;
