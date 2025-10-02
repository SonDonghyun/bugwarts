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
import { useBookStore } from '../stores/useBookStore';

export default function HomePage() {
  const { fetchBookToday } = useBookStore();

  useEffect(() => {
    fetchBookToday();
  }, []);

  return (
    <div className="home-container">
      <HomeLayout>
        <p>서재</p>
      </HomeLayout>
    </div>
  );
}
