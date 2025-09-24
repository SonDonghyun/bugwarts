-- PostgreSQL Sample Data Dump
-- 엔티티 관계를 고려한 샘플 데이터 생성

-- 1. Member 데이터 (20개)
INSERT INTO member (id, email, nickname, social) VALUES
                                                     (1, 'user1@gmail.com', '독서왕김철수', 'GOOGLE'),
                                                     (2, 'user2@kakao.com', '책벌레영희', 'KAKAO'),
                                                     (3, 'user3@gmail.com', '동화마니아', 'GOOGLE'),
                                                     (4, 'user4@kakao.com', '스토리텔러', 'KAKAO'),
                                                     (5, 'user5@gmail.com', '그림책애호가', 'GOOGLE'),
                                                     (6, 'user6@kakao.com', '상상여행자', 'KAKAO'),
                                                     (7, 'user7@gmail.com', '꿈꾸는아이', 'GOOGLE'),
                                                     (8, 'user8@kakao.com', '모험가민수', 'KAKAO'),
                                                     (9, 'user9@gmail.com', '창의적사고', 'GOOGLE'),
                                                     (10, 'user10@kakao.com', '책읽는곰', 'KAKAO'),
                                                     (11, 'user11@gmail.com', '호기심천국', 'GOOGLE'),
                                                     (12, 'user12@kakao.com', '지식탐험가', 'KAKAO'),
                                                     (13, 'user13@gmail.com', '이야기수집가', 'GOOGLE'),
                                                     (14, 'user14@kakao.com', '학습도우미', 'KAKAO'),
                                                     (15, 'user15@gmail.com', '독서치료사', 'GOOGLE'),
                                                     (16, 'user16@kakao.com', '언어발달', 'KAKAO'),
                                                     (17, 'user17@gmail.com', '소통전문가', 'GOOGLE'),
                                                     (18, 'user18@kakao.com', '아동교육', 'KAKAO'),
                                                     (19, 'user19@gmail.com', 'AAC전문가', 'GOOGLE'),
                                                     (20, 'user20@kakao.com', '특수교육', 'KAKAO');

-- 2. Book 데이터 (20개)
INSERT INTO book (id, title, cover, total_page, protagonist, plot) VALUES
                                                                       (1, '빨간모자', 'https://magicbug.s3.ap-northeast-2.amazonaws.com/%EB%8F%99%ED%99%94/level_1/%EB%8F%99%EB%AC%BC/3_1~3_animal_img.png', 16, '소녀', '빨간모자를 쓴 소녀가 할머니집을 방문하면서 벌어지는 모험 이야기'),
                                                                       (2, '백설공주', 'https://magicbug.s3.ap-northeast-2.amazonaws.com/%EB%8F%99%ED%99%94/level_1/2_1~3_animal_img.png', 20, '공주', '일곱 난쟁이와 함께 살게 된 백설공주의 이야기'),
                                                                       (3, '신데렐라', 'https://magicbug.s3.ap-northeast-2.amazonaws.com/%EB%8F%99%ED%99%94/level_1/%EB%8F%99%EB%AC%BC/5_1~3_animal_img.png', 18, '소녀', '유리구두를 신고 무도회에 간 신데렐라의 이야기'),
                                                                       (4, '잭과 콩나무', '\https://magicbug.s3.ap-northeast-2.amazonaws.com/%EB%8F%99%ED%99%94/level_1/%EB%8F%99%EB%AC%BC/4_1~3_animal_img.png', 14, '소년', '마법의 콩으로 거대한 콩나무를 기르게 된 잭의 모험'),
                                                                       (5, '헨젤과 그레텔', 'https://magicbug.s3.ap-northeast-2.amazonaws.com/%EB%8F%99%ED%99%94/level_1/%EC%82%AC%EB%AC%BC/1_1~3_obj_img.png', 16, '남매', '과자집을 발견한 남매의 위험한 모험'),
                                                                       (6, '라푼젤', 'https://magicbug.s3.ap-northeast-2.amazonaws.com/%EB%8F%99%ED%99%94/level_1/%EC%82%AC%EB%AC%BC/2_1~3_obj_img.png', 12, '공주', '긴 머리를 가진 공주가 탑에서 벗어나는 이야기'),
                                                                       (7, '미운 오리 새끼', 'https://magicbug.s3.ap-northeast-2.amazonaws.com/%EB%8F%99%ED%99%94/level_1/%EC%82%AC%EB%AC%BC/3_1~3_obj_img.png', 10, '오리', '백조가 된 미운 오리 새끼의 성장 이야기'),
                                                                       (8, '개미와 베짱이', 'https://magicbug.s3.ap-northeast-2.amazonaws.com/%EB%8F%99%ED%99%94/level_1/%EC%82%AC%EB%AC%BC/4_1~3_obj_img.png', 8, '개미', '성실한 개미와 게으른 베짱이의 이야기'),
                                                                       (9, '토끼와 거북이', 'https://magicbug.s3.ap-northeast-2.amazonaws.com/%EB%8F%99%ED%99%94/level_1/%EC%82%AC%EB%AC%BC/5_1~3_obj_img.png', 8, '거북이', '느리지만 꾸준한 거북이가 이기는 이야기'),
                                                                       (10, '금도끼 은도끼', 'https://magicbug.s3.ap-northeast-2.amazonaws.com/%EB%8F%99%ED%99%94/level_1/%EC%82%AC%EB%9E%8C/1_1~3_person_img.png', 12, '나무꾼', '정직한 나무꾼이 받는 보상 이야기'),
                                                                       (11, '늑대와 일곱 마리 아기 염소', 'https://magicbug.s3.ap-northeast-2.amazonaws.com/%EB%8F%99%ED%99%94/level_1/%EC%82%AC%EB%9E%8C/2_1~3_person_img.png', 14, '염소', '늑대를 물리친 아기 염소들의 이야기'),
                                                                       (12, '피노키오', 'https://magicbug.s3.ap-northeast-2.amazonaws.com/%EB%8F%99%ED%99%94/level_1/%EC%82%AC%EB%9E%8C/3_1~3_person_img.png', 22, '인형', '진짜 소년이 되고 싶은 인형의 이야기'),
                                                                       (13, '알라딘과 요술램프', 'https://magicbug.s3.ap-northeast-2.amazonaws.com/%EB%8F%99%ED%99%94/level_1/%EC%82%AC%EB%9E%8C/4_1~3_person_img.png', 20, '소년', '요술램프를 발견한 알라딘의 모험'),
                                                                       (14, '브레멘 음악대', 'https://magicbug.s3.ap-northeast-2.amazonaws.com/%EB%8F%99%ED%99%94/level_1/%EC%82%AC%EB%9E%8C/5_1~3_person_img.png', 16, '동물들', '네 마리 동물이 음악대를 이루는 이야기'),
                                                                       (15, '콩쥐팥쥐', 'https://magicbug.s3.ap-northeast-2.amazonaws.com/%EB%8F%99%ED%99%94/level_3/%EB%8B%A4%EB%9E%8C%EC%9D%B4%EC%9D%98+%EC%A6%90%EA%B1%B0%EC%9A%B4+%ED%95%98%EB%A3%A8/cover.jpg', 18, '소녀', '착한 콩쥐가 보상받는 전래동화'),
                                                                       (16, '혹부리 영감', 'https://magicbug.s3.ap-northeast-2.amazonaws.com/%EB%8F%99%ED%99%94/level_3/%EA%B3%B0%EB%8F%8C%EC%9D%B4%EC%9D%98+%EC%A6%90%EA%B1%B0%EC%9A%B4+%EC%83%81%EC%83%81/cover.png', 12, '영감', '혹이 떨어진 영감님 이야기'),
                                                                       (17, '선녀와 나무꾼', 'https://magicbug.s3.ap-northeast-2.amazonaws.com/%EB%8F%99%ED%99%94/level_3/%ED%95%91%ED%82%A4%EC%9D%98+%ED%96%89%EB%B3%B5%ED%95%9C%ED%95%98%EB%A3%A8/cover.png', 16, '나무꾼', '선녀와 결혼한 나무꾼의 이야기'),
                                                                       (18, '흥부와 놀부', 'https://magicbug.s3.ap-northeast-2.amazonaws.com/%EB%8F%99%ED%99%94/level_3/%EB%8B%A4%EB%9E%8C%EC%9D%B4%EC%99%80+%EC%B9%9C%EA%B5%AC%EB%93%A4/cover.png', 20, '형제', '착한 흥부와 욕심쟁이 놀부의 이야기'),
                                                                       (19, '바리데기', 'https://magicbug.s3.ap-northeast-2.amazonaws.com/%EB%8F%99%ED%99%94/level_3/%EB%A1%9C%EB%B3%B4%EC%9D%98+%EB%A7%88%EC%9D%8C/cover.png', 24, '공주', '효심 깊은 바리공주 이야기'),
                                                                       (20, '은혜 갚은 두꺼비', 'https://magicbug.s3.ap-northeast-2.amazonaws.com/%EB%8F%99%ED%99%94/level_3/%EA%BF%80%EB%8B%A8%EC%A7%80%EB%A5%BC+%EC%B0%BE%EC%95%84%EC%84%9C/cover.png', 14, '두꺼비', '은혜를 갚는 두꺼비 이야기');

-- 3. AAC 데이터 (30개) - 다양한 상호작용 도구들
INSERT INTO aac (id, name, url) VALUES
                                    (1, '안녕하세요', 'https://example.com/aac/hello.mp3'),
                                    (2, '고마워요', 'https://example.com/aac/thanks.mp3'),
                                    (3, '좋아요', 'https://example.com/aac/good.mp3'),
                                    (4, '싫어요', 'https://example.com/aac/dislike.mp3'),
                                    (5, '더 보고싶어요', 'https://example.com/aac/more.mp3'),
                                    (6, '그만할래요', 'https://example.com/aac/stop.mp3'),
                                    (7, '도와주세요', 'https://example.com/aac/help.mp3'),
                                    (8, '재미있어요', 'https://example.com/aac/fun.mp3'),
                                    (9, '무서워요', 'https://example.com/aac/scary.mp3'),
                                    (10, '궁금해요', 'https://example.com/aac/curious.mp3'),
                                    (11, '웃겨요', 'https://example.com/aac/funny.mp3'),
                                    (12, '슬퍼요', 'https://example.com/aac/sad.mp3'),
                                    (13, '화나요', 'https://example.com/aac/angry.mp3'),
                                    (14, '놀랐어요', 'https://example.com/aac/surprised.mp3'),
                                    (15, '행복해요', 'https://example.com/aac/happy.mp3'),
                                    (16, '예쁘다', 'https://example.com/aac/pretty.mp3'),
                                    (17, '크다', 'https://example.com/aac/big.mp3'),
                                    (18, '작다', 'https://example.com/aac/small.mp3'),
                                    (19, '빠르다', 'https://example.com/aac/fast.mp3'),
                                    (20, '느리다', 'https://example.com/aac/slow.mp3'),
                                    (21, '많다', 'https://example.com/aac/many.mp3'),
                                    (22, '적다', 'https://example.com/aac/few.mp3'),
                                    (23, '뜨겁다', 'https://example.com/aac/hot.mp3'),
                                    (24, '차갑다', 'https://example.com/aac/cold.mp3'),
                                    (25, '높다', 'https://example.com/aac/high.mp3'),
                                    (26, '낮다', 'https://example.com/aac/low.mp3'),
                                    (27, '길다', 'https://example.com/aac/long.mp3'),
                                    (28, '짧다', 'https://example.com/aac/short.mp3'),
                                    (29, '밝다', 'https://example.com/aac/bright.mp3'),
                                    (30, '어둡다', 'https://example.com/aac/dark.mp3');

-- 4. Interaction 데이터 (15개)
INSERT INTO interaction (id, action) VALUES
                                         (1, '터치하기'),
                                         (2, '드래그하기'),
                                         (3, '흔들기'),
                                         (4, '회전시키기'),
                                         (5, '확대하기'),
                                         (6, '축소하기'),
                                         (7, '슬라이드하기'),
                                         (8, '두드리기'),
                                         (9, '그리기'),
                                         (10, '지우기'),
                                         (11, '색칠하기'),
                                         (12, '소리내기'),
                                         (13, '움직이기'),
                                         (14, '숨기기'),
                                         (15, '나타내기');

-- 5. Page 데이터 (각 책당 평균 페이지 수만큼 생성)
-- Book 1: 빨간모자 (16페이지)
INSERT INTO page (id, page_number, content, reading_sentence, url, book_id) VALUES
                                                                                (1, 1, '옛날 옛적에 빨간 모자를 쓴 예쁜 소녀가 살고 있었어요.', '빨간 모자를 쓴 예쁜 소녀가 살고 있었어요.', 'https://example.com/pages/book1_page1.jpg', 1),
                                                                                (2, 2, '소녀의 할머니가 아파서 누워 계셨어요.', '할머니가 아파서 누워 계셨어요.', 'https://example.com/pages/book1_page2.jpg', 1),
                                                                                (3, 3, '엄마는 빨간모자에게 할머니께 드릴 음식을 주었어요.', '할머니께 드릴 음식을 주었어요.', 'https://example.com/pages/book1_page3.jpg', 1),
                                                                                (4, 4, '빨간모자는 숲길을 걸어서 할머니 집으로 갔어요.', '숲길을 걸어서 할머니 집으로 갔어요.', 'https://example.com/pages/book1_page4.jpg', 1),
                                                                                (5, 5, '숲에서 큰 늑대를 만났어요.', '숲에서 큰 늑대를 만났어요.', 'https://example.com/pages/book1_page5.jpg', 1),
                                                                                (6, 6, '늑대는 빨간모자에게 어디 가느냐고 물었어요.', '늑대는 어디 가느냐고 물었어요.', 'https://example.com/pages/book1_page6.jpg', 1),
                                                                                (7, 7, '빨간모자는 할머니 집에 간다고 대답했어요.', '할머니 집에 간다고 대답했어요.', 'https://example.com/pages/book1_page7.jpg', 1),
                                                                                (8, 8, '늑대는 지름길을 가르쳐 주겠다고 했어요.', '늑대는 지름길을 가르쳐 주겠다고 했어요.', 'https://example.com/pages/book1_page8.jpg', 1);

-- Book 2: 백설공주 (일부 페이지만 샘플로)
INSERT INTO page (id, page_number, content, reading_sentence, url, book_id) VALUES
                                                                                (9, 1, '옛날 어느 나라에 아름다운 백설공주가 살고 있었어요.', '아름다운 백설공주가 살고 있었어요.', 'https://example.com/pages/book2_page1.jpg', 2),
                                                                                (10, 2, '새엄마 왕비는 매일 거울에게 물었어요.', '새엄마 왕비는 매일 거울에게 물었어요.', 'https://example.com/pages/book2_page2.jpg', 2),
                                                                                (11, 3, '거울아 거울아, 세상에서 누가 가장 예쁘니?', '거울아 거울아, 세상에서 누가 가장 예쁘니?', 'https://example.com/pages/book2_page3.jpg', 2),
                                                                                (12, 4, '백설공주가 가장 아름답다고 거울이 대답했어요.', '백설공주가 가장 아름답다고 대답했어요.', 'https://example.com/pages/book2_page4.jpg', 2);

-- Book 3: 신데렐라 (일부 페이지만 샘플로)
INSERT INTO page (id, page_number, content, reading_sentence, url, book_id) VALUES
                                                                                (13, 1, '착한 신데렐라는 새엄마와 언니들과 함께 살았어요.', '착한 신데렐라는 새엄마와 언니들과 함께 살았어요.', 'https://example.com/pages/book3_page1.jpg', 3),
                                                                                (14, 2, '신데렐라는 매일 집안일을 해야 했어요.', '신데렐라는 매일 집안일을 해야 했어요.', 'https://example.com/pages/book3_page2.jpg', 3),
                                                                                (15, 3, '어느 날 왕궁에서 무도회가 열렸어요.', '어느 날 왕궁에서 무도회가 열렸어요.', 'https://example.com/pages/book3_page3.jpg', 3),
                                                                                (16, 4, '신데렐라도 무도회에 가고 싶었어요.', '신데렐라도 무도회에 가고 싶었어요.', 'https://example.com/pages/book3_page4.jpg', 3);

-- 더 많은 페이지들 (간단히 일부만 추가)
INSERT INTO page (id, page_number, content, reading_sentence, url, book_id) VALUES
                                                                                (17, 1, '잭은 엄마와 함께 가난하게 살고 있었어요.', '잭은 엄마와 함께 가난하게 살고 있었어요.', 'https://example.com/pages/book4_page1.jpg', 4),
                                                                                (18, 2, '잭은 시장에 소를 팔러 갔어요.', '잭은 시장에 소를 팔러 갔어요.', 'https://example.com/pages/book4_page2.jpg', 4),
                                                                                (19, 1, '헨젤과 그레텔은 남매였어요.', '헨젤과 그레텔은 남매였어요.', 'https://example.com/pages/book5_page1.jpg', 5),
                                                                                (20, 2, '가족은 매우 가난했어요.', '가족은 매우 가난했어요.', 'https://example.com/pages/book5_page2.jpg', 5);

-- 6. PageAac 관계 데이터 (페이지와 AAC 연결)
INSERT INTO page_aac (page_id, aac_id) VALUES
                                           (1, 1), (1, 8), (1, 15), -- 빨간모자 1페이지: 안녕하세요, 재미있어요, 행복해요
                                           (2, 12), (2, 7), -- 빨간모자 2페이지: 슬퍼요, 도와주세요
                                           (3, 3), (3, 2), -- 빨간모자 3페이지: 좋아요, 고마워요
                                           (4, 8), (4, 10), -- 빨간모자 4페이지: 재미있어요, 궁금해요
                                           (5, 9), (5, 14), -- 빨간모자 5페이지: 무서워요, 놀랐어요
                                           (6, 10), (6, 9), -- 빨간모자 6페이지: 궁금해요, 무서워요
                                           (7, 1), (7, 3), -- 빨간모자 7페이지: 안녕하세요, 좋아요
                                           (8, 9), (8, 7), -- 빨간모자 8페이지: 무서워요, 도와주세요
                                           (9, 16), (9, 15), (9, 8), -- 백설공주 1페이지: 예쁘다, 행복해요, 재미있어요
                                           (10, 10), (10, 14), -- 백설공주 2페이지: 궁금해요, 놀랐어요
                                           (11, 10), (11, 8), -- 백설공주 3페이지: 궁금해요, 재미있어요
                                           (12, 14), (12, 16), -- 백설공주 4페이지: 놀랐어요, 예쁘다
                                           (13, 12), (13, 7), -- 신데렐라 1페이지: 슬퍼요, 도와주세요
                                           (14, 12), (14, 6), -- 신데렐라 2페이지: 슬퍼요, 그만할래요
                                           (15, 15), (15, 10), -- 신데렐라 3페이지: 행복해요, 궁금해요
                                           (16, 5), (16, 15), -- 신데렐라 4페이지: 더 보고싶어요, 행복해요
                                           (17, 12), (17, 7), -- 잭과 콩나무 1페이지: 슬퍼요, 도와주세요
                                           (18, 10), (18, 8), -- 잭과 콩나무 2페이지: 궁금해요, 재미있어요
                                           (19, 15), (19, 8), -- 헨젤과 그레텔 1페이지: 행복해요, 재미있어요
                                           (20, 12), (20, 22); -- 헨젤과 그레텔 2페이지: 슬퍼요, 적다


-- 7. BookInteraction 관계 데이터 (책과 상호작용 연결) - 수정된 버전
-- Interaction 테이블에 실제 존재하는 ID(1-15)만 사용
INSERT INTO book_interaction (book_id, interaction_id) VALUES
                                                           (1, 1), (1, 2), (1, 8), -- 빨간모자: 터치하기, 드래그하기, 두드리기
                                                           (2, 1), (2, 5), (2, 12), -- 백설공주: 터치하기, 확대하기, 소리내기
                                                           (3, 1), (3, 7), (3, 11), -- 신데렐라: 터치하기, 슬라이드하기, 색칠하기
                                                           (4, 1), (4, 4), (4, 13), -- 잭과 콩나무: 터치하기, 회전시키기, 움직이기
                                                           (5, 1), (5, 3), (5, 9), -- 헨젤과 그레텔: 터치하기, 흔들기, 그리기
                                                           (6, 1), (6, 2), (6, 11), -- 라푼젤: 터치하기, 드래그하기, 색칠하기
                                                           (7, 1), (7, 13), (7, 12), -- 미운 오리 새끼: 터치하기, 움직이기, 소리내기
                                                           (8, 1), (8, 8), (8, 15), -- 개미와 베짱이: 터치하기, 두드리기, 나타내기
                                                           (9, 1), (9, 13), (9, 12), -- 토끼와 거북이: 터치하기, 움직이기, 소리내기
                                                           (10, 1), (10, 6), (10, 14), -- 금도끼 은도끼: 터치하기, 축소하기, 숨기기
                                                           (11, 1), (11, 3), (11, 8), -- 늑대와 일곱 마리 아기 염소: 터치하기, 흔들기, 두드리기
                                                           (12, 1), (12, 4), (12, 9), -- 피노키오: 터치하기, 회전시키기, 그리기
                                                           (13, 1), (13, 5), (13, 11), -- 알라딘과 요술램프: 터치하기, 확대하기, 색칠하기
                                                           (14, 1), (14, 12), (14, 13), -- 브레멘 음악대: 터치하기, 소리내기, 움직이기
                                                           (15, 1), (15, 7), (15, 10), -- 콩쥐팥쥐: 터치하기, 슬라이드하기, 지우기
                                                           (16, 1), (16, 2), (16, 15), -- 혹부리 영감: 터치하기, 드래그하기, 나타내기
                                                           (17, 1), (17, 11), (17, 14), -- 선녀와 나무꾼: 터치하기, 색칠하기, 숨기기
                                                           (18, 1), (18, 4), (18, 6), -- 흥부와 놀부: 터치하기, 회전시키기, 축소하기
                                                           (19, 1), (19, 9), (19, 12), -- 바리데기: 터치하기, 그리기, 소리내기
                                                           (20, 1), (20, 13), (20, 8); -- 은혜 갚은 두꺼비: 터치하기, 움직이기, 두드리기

-- 8. MemberBook 관계 데이터 (사용자와 책 읽기 진행률)
INSERT INTO member_book (member_id, book_id, read_page, done_at, created_at, updated_at) VALUES
                                                                                             (1, 1, 8, NULL, '2024-01-15 10:00:00', '2024-01-20 15:30:00'),
                                                                                             (1, 2, 20, '2024-02-01 14:00:00', '2024-01-25 09:00:00', '2024-02-01 14:00:00'),
                                                                                             (2, 1, 16, '2024-01-18 16:00:00', '2024-01-10 11:00:00', '2024-01-18 16:00:00'),
                                                                                             (2, 3, 10, NULL, '2024-02-05 13:00:00', '2024-02-10 10:00:00'),
                                                                                             (3, 4, 14, '2024-01-30 12:00:00', '2024-01-20 08:00:00', '2024-01-30 12:00:00'),
                                                                                             (3, 5, 8, NULL, '2024-02-01 10:00:00', '2024-02-05 14:00:00'),
                                                                                             (4, 6, 12, '2024-02-15 11:00:00', '2024-02-10 09:00:00', '2024-02-15 11:00:00'),
                                                                                             (4, 7, 5, NULL, '2024-02-20 15:00:00', '2024-02-22 16:00:00'),
                                                                                             (5, 8, 8, '2024-01-25 13:00:00', '2024-01-20 10:00:00', '2024-01-25 13:00:00'),
                                                                                             (5, 9, 6, NULL, '2024-02-01 11:00:00', '2024-02-03 12:00:00'),
                                                                                             (6, 10, 12, '2024-02-10 14:00:00', '2024-02-05 09:00:00', '2024-02-10 14:00:00'),
                                                                                             (7, 11, 10, NULL, '2024-02-15 10:00:00', '2024-02-18 11:00:00'),
                                                                                             (8, 12, 15, NULL, '2024-02-20 12:00:00', '2024-02-25 13:00:00'),
                                                                                             (9, 13, 20, '2024-02-28 15:00:00', '2024-02-25 10:00:00', '2024-02-28 15:00:00'),
                                                                                             (10, 14, 8, NULL, '2024-03-01 09:00:00', '2024-03-03 10:00:00'),
                                                                                             (11, 15, 18, '2024-03-05 16:00:00', '2024-03-01 11:00:00', '2024-03-05 16:00:00'),
                                                                                             (12, 16, 6, NULL, '2024-03-10 14:00:00', '2024-03-12 15:00:00'),
                                                                                             (13, 17, 16, '2024-03-15 12:00:00', '2024-03-10 13:00:00', '2024-03-15 12:00:00'),
                                                                                             (14, 18, 12, NULL, '2024-03-20 10:00:00', '2024-03-22 11:00:00'),
                                                                                             (15, 19, 20, NULL, '2024-03-25 15:00:00', '2024-03-28 16:00:00'),
                                                                                             (16, 20, 14, '2024-03-30 13:00:00', '2024-03-25 12:00:00', '2024-03-30 13:00:00');

-- 9. MemberPage 관계 데이터 (사용자가 녹음한 페이지)
INSERT INTO member_page (member_id, page_id, url) VALUES
                                                      (1, 1, 'https://example.com/recordings/member1_page1.mp3'),
                                                      (1, 2, 'https://example.com/recordings/member1_page2.mp3'),
                                                      (1, 3, 'https://example.com/recordings/member1_page3.mp3'),
                                                      (2, 1, 'https://example.com/recordings/member2_page1.mp3'),
                                                      (2, 9, 'https://example.com/recordings/member2_page9.mp3'),
                                                      (3, 17, 'https://example.com/recordings/member3_page17.mp3'),
                                                      (3, 18, 'https://example.com/recordings/member3_page18.mp3'),
                                                      (4, 13, 'https://example.com/recordings/member4_page13.mp3'),
                                                      (4, 14, 'https://example.com/recordings/member4_page14.mp3'),
                                                      (5, 19, 'https://example.com/recordings/member5_page19.mp3'),
                                                      (6, 4, 'https://example.com/recordings/member6_page4.mp3'),
                                                      (7, 5, 'https://example.com/recordings/member7_page5.mp3'),
                                                      (8, 6, 'https://example.com/recordings/member8_page6.mp3'),
                                                      (9, 7, 'https://example.com/recordings/member9_page7.mp3'),
                                                      (10, 8, 'https://example.com/recordings/member10_page8.mp3'),
                                                      (11, 10, 'https://example.com/recordings/member11_page10.mp3'),
                                                      (12, 11, 'https://example.com/recordings/member12_page11.mp3'),
                                                      (13, 12, 'https://example.com/recordings/member13_page12.mp3'),
                                                      (14, 15, 'https://example.com/recordings/member14_page15.mp3'),
                                                      (15, 16, 'https://example.com/recordings/member15_page16.mp3');

-- 시퀀스 값 업데이트 (PostgreSQL AUTO INCREMENT 대응)
SELECT setval('member_id_seq', (SELECT MAX(id) FROM member));
SELECT setval('book_id_seq', (SELECT MAX(id) FROM book));
SELECT setval('aac_id_seq', (SELECT MAX(id) FROM aac));
SELECT setval('interaction_id_seq', (SELECT MAX(id) FROM interaction));
SELECT setval('page_id_seq', (SELECT MAX(id) FROM page));