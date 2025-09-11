import './homePage.css';
import SideBar from '../components/sideBar';
import HomeRight from '../components/homeRight';

function homePage() {
  return (
    <div className="homePage">
      <SideBar />
      <HomeRight />
    </div>
  );
}

export default homePage;
