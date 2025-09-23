import { Link, useLocation } from 'react-router-dom';
import './sideBar.css';
import DottedCard from './dottedCard';
import { useState, useEffect } from 'react';

import wizard from '../assets/bugImg.png';
import duck from '../assets/duckImg.png';
import car from '../assets/carImg.png';
import train from '../assets/trainImg.png';
import dragon from '../assets/dragon.png';

function SideBar() {
  const location = useLocation();

  // 로그인 상태를 state로 관리
  const [isLoggedIn, setIsLoggedIn] = useState(
    localStorage.getItem('isLoggedIn') === 'true',
  );

  // localStorage 변경 감지 (로그인/로그아웃 시 state 업데이트)
  useEffect(() => {
    const handleStorageChange = () => {
      setIsLoggedIn(localStorage.getItem('isLoggedIn') === 'true');
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const handleLogout = async () => {
    try {
      await fetch(
        `${import.meta.env.VITE_REACT_APP_SPRING_BASE_URL}/api/member/logout`,
        {
          method: 'POST',
          credentials: 'include',
        },
      );
      localStorage.removeItem('isLoggedIn');
      setIsLoggedIn(false); // 새로고침 없이 상태 갱신
      window.location.href = '/login';
    } catch (err) {
      console.error('로그아웃 실패', err);
    }
  };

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
