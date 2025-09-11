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

import React from "react";
import HomeLayout from "../components/homeLayout";

export default function homePage() {
  return (
    <HomeLayout>
      <p>서재</p>
    </HomeLayout>
  );
}
