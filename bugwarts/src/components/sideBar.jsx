import { Link, useLocation } from 'react-router-dom';
import './sideBar.css';
import DottedCard from './dottedCard';

import wizard from '../assets/bugImg.png';
import duck from '../assets/duckImg.png';
import car from '../assets/carImg.png';
import train from '../assets/trainImg.png';

function SideBar() {
  const location = useLocation();

  const items = [
    {
      id: 'wizard',
      label: '',
      icon: wizard,
      bg: '#FFFFFF',
      text: '#000000ff',
      border: '#000000ff',
      iconSize: '110px',
      link: '/',
    },
    {
      id: 'duck',
      label: '책꽃이',
      icon: duck,
      bg: '#023F86',
      text: '#FFFFFF',
      border: '#FFFFFF',
      iconSize: '70px',
      link: '/mylibrary',
    },
    {
      id: 'car',
      label: '검색',
      icon: car,
      bg: '#DC0527',
      text: '#FFFFFF',
      border: '#FFFFFF',
      iconSize: '75px',
      link: '/search',
    },
    {
      id: 'train',
      label: '로그인',
      icon: train,
      bg: '#F9E4B7',
      text: '#0b2a4a',
      border: '#F59E0B',
      iconSize: '75px',
      link: '/login',
    },
  ];

  return (
    <aside className="sidebar">
      {items.map((it) => {
        const isActive = location.pathname === it.link; // 현재 페이지인지 확인

        return (
          <Link key={it.id} to={it.link} style={{ textDecoration: 'none' }}>
            <div
              className="sidebar__cell"
              style={{
                '--icon-size': it.iconSize,
                opacity: isActive ? 0.5 : 1, // 현재 페이지면 투명도 적용
                transition: 'opacity 0.3s',
              }}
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
          </Link>
        );
      })}
    </aside>
  );
}

export default SideBar;
