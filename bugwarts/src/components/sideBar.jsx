import { Link, useLocation, useNavigate } from 'react-router-dom';
import './sideBar.css';
import DottedCard from './dottedCard';
import { useAuthStore } from '../stores/useAuthStore';

import wizard from '../assets/bugImg.png';
import duck from '../assets/duckImg.png';
import car from '../assets/carImg.png';
import train from '../assets/trainImg.png';
import dragon from '../assets/dragon.png';

function SideBar() {
  const location = useLocation();
  // const navigate = useNavigate

  const { isLoggedIn, logout } = useAuthStore();

  const handleLogout = () => {
    logout();
    window.location.replace('/')
  }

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
      id: 'auth',
      label: isLoggedIn ? '로그아웃' : '로그인',
      icon: isLoggedIn ? dragon : train,
      bg: '#F9E4B7',
      text: '#0b2a4a',
      border: '#F59E0B',
      iconSize: '75px',
      link: isLoggedIn ? '#' : '/login',
      onClick: isLoggedIn ? handleLogout : null,
    },
  ];

  return (
    <aside className="sidebar">
      {items.map((it) => {
        const isActive = location.pathname === it.link;

        return (
          <div key={it.id} style={{ textDecoration: 'none' }}>
            <div
              className="sidebar__cell"
              style={{
                '--icon-size': it.iconSize,
                opacity: isActive ? 0.5 : 1,
                transition: 'opacity 0.3s',
              }}
              onClick={it.onClick}
            >
              {!it.onClick ? (
                <Link to={it.link} style={{ textDecoration: 'none' }}>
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
                </Link>
              ) : (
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
              )}
            </div>
          </div>
        );
      })}
    </aside>
  );
}

export default SideBar;
