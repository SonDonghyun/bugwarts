
import './storyMapBtn.css';
import book from '../assets/storyMap.png';

function StoryMapBtn({onClick}) {
  // 🔑 onClick prop 받기
  return (
    <div>
        <button type='button' className='storyBtn' onClick={onClick}>
            <img src={book} alt="스토리맵" />
        </button>
    </div>
  )
}

export default StoryMapBtn;
