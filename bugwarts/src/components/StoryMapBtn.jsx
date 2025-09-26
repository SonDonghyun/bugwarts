
import './storyMapBtn.css';

function StoryMapBtn({onClick}) {
  // 🔑 onClick prop 받기
  return (
    <div>
        <button type='button' onClick={onClick}>
            스토리맵버튼
        </button>
    </div>
  )
}

export default StoryMapBtn;
