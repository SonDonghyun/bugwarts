import './HomeChar.css';
import BlueCircle from './BlueCircle.jsx';
import YellowCircle from './YellowCircle.jsx';
import PinkCircle from './PinkCircle.jsx';

function HomeChar() {
  return (
    <div className="HomeChar-container">
      <div className="home-mag">
        <PinkCircle />
        <YellowCircle />
        <BlueCircle />
      </div>
      <div className="home-char"></div>
    </div>
  );
}

export default HomeChar;
