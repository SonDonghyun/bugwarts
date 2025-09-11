import './HomeMyLibrary.css';
import YellowCircle from './YellowCircle.jsx';
import DottedCard from './dottedCard.jsx';
import '../font/merona.css';

function HomeMyLibrary() {
  return (
    <div className="home-my-library-container">
      <div className="home-my-library-left">
        <div className="home-my-library-cir">
          <YellowCircle />
        </div>
        <div className="home-my-library-book">
          <DottedCard
            width={'70%'}
            height={'95%'}
            bgColor={'#ffffffff'}
            borderColor={'#000000ff'}
          >
            <div className="home-my-library-bookCnt">15권</div>
          </DottedCard>
        </div>
      </div>
      <div className="home-my-library-title">내가 읽은 책</div>
      <div className="home-my-library-right"></div>
    </div>
  );
}

export default HomeMyLibrary;
