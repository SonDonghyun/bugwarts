import "./sideBar.css";
import DottedCard from "./dottedCard";

import wizard from "../assets/bugImg.png";   // 없으면 이 줄 지우고 아래 items에서 duck으로 바꿔도 OK
import duck   from "../assets/duckImg.png";
import car    from "../assets/carImg.png";
import train  from "../assets/trainImg.png";

export default function SideBar() {
  const items = [
    { id: "wizard",  icon: wizard, bg: "#FFFFFF", text: "#050505", border: "#050505", iconSize:"100px" },
    { id: "duck",   label: "책꽃이", icon: duck,   bg: "#023F86", text: "#FFFFFF", border: "#FFFFFF", iconSize:"75px"},
    { id: "car",    label: "검색",   icon: car,    bg: "#DC0527", text: "#FFFFFF", border: "#FFFFFF", iconSize:"85px" },
    { id: "train",  label: "로그인", icon: train,  bg: "#F9E4B7", text: "#0b2a4a", border: "#F59E0B", iconSize:"85px" },
  ];

  return (
    <aside className="sidebar">
      {items.map(it => (
        <div className="sidebar__cell" key={it.id} style={{ '--icon-size': it.iconSize }}>
          <DottedCard width={120} height={120} bgColor={it.bg} borderColor={it.border}>
            <img src={it.icon} alt="" className="sb-icon" />
            <span className="sb-label" style={{ color: it.text }}>{it.label}</span>
          </DottedCard>
        </div>
      ))}
    </aside>
  );
}


