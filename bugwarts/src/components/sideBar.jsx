import './sideBar.css';
import DottedCard from './dottedCard';

import wizard from '../assets/bugImg.png'; // 없으면 이 줄 지우고 아래 items에서 duck으로 바꿔도 OK
import duck from '../assets/duckImg.png';
import car from '../assets/carImg.png';
import train from '../assets/trainImg.png';

function SideBar() {
  const items = [
    {
      id: 'wizard',
      label: '',
      icon: wizard,
      bg: '#FFFFFF',
      text: '#000000ff',
      border: '#000000ff',
      iconSize: '110px',
    },
    {
      id: 'duck',
      label: '책꽃이',
      icon: duck,
      bg: '#023F86',
      text: '#FFFFFF',
      border: '#FFFFFF',
      iconSize: '70px',
    },
    {
      id: 'car',
      label: '검색',
      icon: car,
      bg: '#DC0527',
      text: '#FFFFFF',
      border: '#FFFFFF',
      iconSize: '75px',
    },
    {
      id: 'train',
      label: '로그인',
      icon: train,
      bg: '#F9E4B7',
      text: '#0b2a4a',
      border: '#F59E0B',
      iconSize: '75px',
    },
  ];

  return (
    <aside className="sidebar">
      {items.map((it) => (
        <div
          className="sidebar__cell"
          key={it.id}
          style={{ '--icon-size': it.iconSize }}
        >
          <DottedCard
            width={120}
            height={120}
            bgColor={it.bg}
            borderColor={it.border}
          >
            <div className="sb-content">
              <img src={it.icon} alt="" className="sb-icon" />
              {it.label && (
                <span className="sb-label" style={{ color: it.text }}>
                  {it.label}
                </span>
              )}
            </div>
          </DottedCard>
        </div>
      ))}
    </aside>
  );
}

export default SideBar;
