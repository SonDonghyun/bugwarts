import React from "react";
import Sidebar from "../components/sideBar";
import HomeRight from "../components/homeRight";
import "./homeLayout.css";

export default function HomeLayout() {
  return (
    <div className="home-layout">
      {/* 왼쪽 사이드바 */}
      <div className="side">
        <div className="bar">
          <Sidebar />
        </div>
      </div>

      {/* 오른쪽 컨텐츠 - HomeRight 전체 */}
      <div className="home-content">
        <HomeRight />
      </div>
    </div>
  );
}