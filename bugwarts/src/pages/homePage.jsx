// import './homePage.css';
// import SideBar from '../components/sideBar';
// import HomeRight from '../components/homeRight';

// function homePage() {
//   return (
//     <div className="homePage">
//       <SideBar />
//       <HomeRight />
//     </div>
//   );
// }

// export default homePage;

import React, { useEffect } from 'react';
import HomeLayout from '../components/homeLayout';
import { useAuthStore } from '../stores/useAuthStore';
import { useBookStore } from '../stores/useBookStore';
import HomeModal from '../components/homeModal';

export default function HomePage() {
  const refreshToken = useAuthStore((s) => s.refreshToken);
  const { fetchBookToday } = useBookStore();

  useEffect(() => {
    refreshToken();
    fetchBookToday();
  }, []);

  return (
    <div className="home-container">
      <HomeLayout>
        <p>서재</p>
      </HomeLayout>
      <HomeModal />
    </div>
  );
}
