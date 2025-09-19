// PinkCircle.jsx
import './PinkCircle.css';

function PinkCircle({ onClick }) {
  // 🔑 onClick prop 받기
  return <div className="PinkCircle-container" onClick={onClick}></div>; // 🔑 클릭 이벤트 연결
}

export default PinkCircle;
