import DottedCard from "../components/dottedCard";
import "./homePage.css";

export default function HomeBoard() {
  return (

    <section className="board">
      {/* 예시 레이아웃 — 필요에 맞게 수정 */}
      <div className="area titles">
        <DottedCard width="100%" height="300px" bgColor="#FFD028" borderColor="#FF7A1A">
          <div>그림액자</div>
        </DottedCard>
      </div>

      <div className="area books">
        <DottedCard width="100%" height="200px" bgColor="#0A3E86" borderColor="#FFFFFF">
          <h2 className="title-white">내가 읽은 책</h2>
        </DottedCard>
      </div>
      
      <div className="area doll">
         <div className="right-grid">
          {/* 1행: 검색바 */}
          <div className="search-wrap">
            <div className="search-pill">
              <span className="search-ico">🔍</span>
              <input placeholder="검색어를 입력하세요" />
            </div>
          </div>

          {/* 2행: 오른쪽 카드(높이 줄임) */}
          <div className="right-card">
            <DottedCard width="100%" height="100%" bgColor="#FFE4CC" borderColor="#FF7A1A">
              <div>오른쪽 카드</div>
            </DottedCard>
          </div>
        </div>
      </div>
    </section>
  );
}
