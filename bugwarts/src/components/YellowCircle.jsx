// YellowCircle.jsx
import './YellowCircle.css';

function YellowCircle({ onClick }) {
  // 🔑 onClick prop 받기
  return <div className="YellowCircle-container" onClick={onClick}></div>; // 🔑 클릭 이벤트 연결
}

export default YellowCircle;
