// BlueCircle.jsx
import './BlueCircle.css';

function BlueCircle({ onClick }) {
  // 🔑 onClick prop 받기
  return <div className="BlueCircle-container" onClick={onClick}></div>; // 🔑 클릭 이벤트 연결
}

export default BlueCircle;
