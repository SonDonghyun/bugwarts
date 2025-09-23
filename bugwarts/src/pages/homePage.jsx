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

import { React, useEffect} from "react";
import HomeLayout from "../components/homeLayout";
import { useAuthStore } from "../stores/useAuthStore";

export default function homePage() {
  const { token, refreshToken } = useAuthStore();

  useEffect(() => {
    if (!token) {
      refreshToken(); // 쿠키 있으면 성공, 없으면 조용히 실패하게 구현
    }
  }, [token]);

  return (
    <HomeLayout>
      <p>서재</p>
    </HomeLayout>
  );
}
