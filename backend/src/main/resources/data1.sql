-- JPA가 테이블을 생성한 후 실행할 데이터 INSERT SQL

-- AAC 테스트 데이터 (10개)
INSERT INTO aac (id, name, url) VALUES
                                    (1, '안녕', 'https://aac.example.com/hello'),
                                    (2, '감사', 'https://aac.example.com/thanks'),
                                    (3, '미안', 'https://aac.example.com/sorry'),
                                    (4, '도움', 'https://aac.example.com/help'),
                                    (5, '학교', 'https://aac.example.com/school'),
                                    (6, '집', 'https://aac.example.com/home'),
                                    (7, '음식', 'https://aac.example.com/food'),
                                    (8, '친구', 'https://aac.example.com/friend'),
                                    (9, '가족', 'https://aac.example.com/family'),
                                    (10, '사랑', 'https://aac.example.com/love')
    ON CONFLICT (id) DO NOTHING;

-- JOIN 방식 Page 테스트 데이터 (20개) - JPA가 생성한 테이블에 맞춤
INSERT INTO page (id, page_number, content) VALUES
                                                (1, 1, '안녕하세요. 좋은 하루 되세요.'),
                                                (2, 2, '감사합니다. 많은 도움이 되었습니다.'),
                                                (3, 3, '미안합니다. 늦어서 죄송해요.'),
                                                (4, 4, '도움이 필요해요. 같이 해주실래요?'),
                                                (5, 5, '학교에서 친구들과 즐겁게 놀았어요.'),
                                                (6, 6, '집에서 가족과 함께 저녁을 먹었어요.'),
                                                (7, 7, '맛있는 음식을 같이 먹어요.'),
                                                (8, 8, '친구와 함께 놀이터에서 놀았어요.'),
                                                (9, 9, '가족 모두 건강하게 지내고 있어요.'),
                                                (10, 10, '사랑하는 마음을 표현해보세요.'),
                                                (11, 11, '오늘 날씨가 정말 좋네요.'),
                                                (12, 12, '새로운 것을 배우는 것은 즐거워요.'),
                                                (13, 13, '운동을 하면 기분이 좋아져요.'),
                                                (14, 14, '책을 읽는 시간이 행복해요.'),
                                                (15, 15, '음악을 들으며 휴식을 취해요.'),
                                                (16, 16, '여행을 가고 싶어요.'),
                                                (17, 17, '맛있는 케이크를 만들어봐요.'),
                                                (18, 18, '꽃이 예쁘게 피었네요.'),
                                                (19, 19, '별이 밝게 빛나고 있어요.'),
                                                (20, 20, '꿈을 이루기 위해 노력해요.')
    ON CONFLICT (id) DO NOTHING;

-- Page-AAC 관계 데이터 (JPA가 생성한 중간 테이블명에 맞춤)
-- 테이블명이 page_aac 또는 page_aacs일 수 있음 (JPA 설정에 따라)
INSERT INTO page_aac (page_id, aac_id) VALUES
-- 페이지 1: 안녕, 감사
(1, 1), (1, 2),
-- 페이지 2: 감사, 도움
(2, 2), (2, 4),
-- 페이지 3: 미안
(3, 3),
-- 페이지 4: 도움, 친구
(4, 4), (4, 8),
-- 페이지 5: 학교, 친구
(5, 5), (5, 8),
-- 페이지 6: 집, 가족
(6, 6), (6, 9),
-- 페이지 7: 음식, 가족
(7, 7), (7, 9),
-- 페이지 8: 친구, 학교
(8, 8), (8, 5),
-- 페이지 9: 가족, 사랑
(9, 9), (9, 10),
-- 페이지 10: 사랑, 안녕
(10, 10), (10, 1),
-- 페이지 11: 안녕
(11, 1),
-- 페이지 12: 학교, 도움
(12, 5), (12, 4),
-- 페이지 13: 도움
(13, 4),
-- 페이지 14: 학교
(14, 5),
-- 페이지 15: 음식
(15, 7),
-- 페이지 16: 가족, 사랑
(16, 9), (16, 10),
-- 페이지 17: 음식, 감사
(17, 7), (17, 2),
-- 페이지 18: 사랑
(18, 10),
-- 페이지 19: 안녕, 사랑
(19, 1), (19, 10),
-- 페이지 20: 감사, 사랑, 가족
(20, 2), (20, 10), (20, 9)
    ON CONFLICT (page_id, aac_id) DO NOTHING;

-- JSONB 방식 Jpage 테스트 데이터 (20개)
INSERT INTO jpage (id, page_number, content, aacs) VALUES
                                                       (1, 1, '안녕하세요. 좋은 하루 되세요.',
                                                        '[{"id": 1, "name": "안녕", "url": "https://aac.example.com/hello"}, {"id": 2, "name": "감사", "url": "https://aac.example.com/thanks"}]'::jsonb),

                                                       (2, 2, '감사합니다. 많은 도움이 되었습니다.',
                                                        '[{"id": 2, "name": "감사", "url": "https://aac.example.com/thanks"}, {"id": 4, "name": "도움", "url": "https://aac.example.com/help"}]'::jsonb),

                                                       (3, 3, '미안합니다. 늦어서 죄송해요.',
                                                        '[{"id": 3, "name": "미안", "url": "https://aac.example.com/sorry"}]'::jsonb),

                                                       (4, 4, '도움이 필요해요. 같이 해주실래요?',
                                                        '[{"id": 4, "name": "도움", "url": "https://aac.example.com/help"}, {"id": 8, "name": "친구", "url": "https://aac.example.com/friend"}]'::jsonb),

                                                       (5, 5, '학교에서 친구들과 즐겁게 놀았어요.',
                                                        '[{"id": 5, "name": "학교", "url": "https://aac.example.com/school"}, {"id": 8, "name": "친구", "url": "https://aac.example.com/friend"}]'::jsonb),

                                                       (6, 6, '집에서 가족과 함께 저녁을 먹었어요.',
                                                        '[{"id": 6, "name": "집", "url": "https://aac.example.com/home"}, {"id": 9, "name": "가족", "url": "https://aac.example.com/family"}]'::jsonb),

                                                       (7, 7, '맛있는 음식을 같이 먹어요.',
                                                        '[{"id": 7, "name": "음식", "url": "https://aac.example.com/food"}, {"id": 9, "name": "가족", "url": "https://aac.example.com/family"}]'::jsonb),

                                                       (8, 8, '친구와 함께 놀이터에서 놀았어요.',
                                                        '[{"id": 8, "name": "친구", "url": "https://aac.example.com/friend"}, {"id": 5, "name": "학교", "url": "https://aac.example.com/school"}]'::jsonb),

                                                       (9, 9, '가족 모두 건강하게 지내고 있어요.',
                                                        '[{"id": 9, "name": "가족", "url": "https://aac.example.com/family"}, {"id": 10, "name": "사랑", "url": "https://aac.example.com/love"}]'::jsonb),

                                                       (10, 10, '사랑하는 마음을 표현해보세요.',
                                                        '[{"id": 10, "name": "사랑", "url": "https://aac.example.com/love"}, {"id": 1, "name": "안녕", "url": "https://aac.example.com/hello"}]'::jsonb),

                                                       (11, 11, '오늘 날씨가 정말 좋네요.',
                                                        '[{"id": 1, "name": "안녕", "url": "https://aac.example.com/hello"}]'::jsonb),

                                                       (12, 12, '새로운 것을 배우는 것은 즐거워요.',
                                                        '[{"id": 5, "name": "학교", "url": "https://aac.example.com/school"}, {"id": 4, "name": "도움", "url": "https://aac.example.com/help"}]'::jsonb),

                                                       (13, 13, '운동을 하면 기분이 좋아져요.',
                                                        '[{"id": 4, "name": "도움", "url": "https://aac.example.com/help"}]'::jsonb),

                                                       (14, 14, '책을 읽는 시간이 행복해요.',
                                                        '[{"id": 5, "name": "학교", "url": "https://aac.example.com/school"}]'::jsonb),

                                                       (15, 15, '음악을 들으며 휴식을 취해요.',
                                                        '[{"id": 7, "name": "음식", "url": "https://aac.example.com/food"}]'::jsonb),

                                                       (16, 16, '여행을 가고 싶어요.',
                                                        '[{"id": 9, "name": "가족", "url": "https://aac.example.com/family"}, {"id": 10, "name": "사랑", "url": "https://aac.example.com/love"}]'::jsonb),

                                                       (17, 17, '맛있는 케이크를 만들어봐요.',
                                                        '[{"id": 7, "name": "음식", "url": "https://aac.example.com/food"}, {"id": 2, "name": "감사", "url": "https://aac.example.com/thanks"}]'::jsonb),

                                                       (18, 18, '꽃이 예쁘게 피었네요.',
                                                        '[{"id": 10, "name": "사랑", "url": "https://aac.example.com/love"}]'::jsonb),

                                                       (19, 19, '별이 밝게 빛나고 있어요.',
                                                        '[{"id": 1, "name": "안녕", "url": "https://aac.example.com/hello"}, {"id": 10, "name": "사랑", "url": "https://aac.example.com/love"}]'::jsonb),

                                                       (20, 20, '꿈을 이루기 위해 노력해요.',
                                                        '[{"id": 2, "name": "감사", "url": "https://aac.example.com/thanks"}, {"id": 10, "name": "사랑", "url": "https://aac.example.com/love"}, {"id": 9, "name": "가족", "url": "https://aac.example.com/family"}]'::jsonb)

    ON CONFLICT (id) DO NOTHING;


-- 데이터 확인용 쿼리 (주석 해제해서 사용)
/*
-- 데이터 개수 확인
SELECT
    (SELECT COUNT(*) FROM aac) as aac_count,
    (SELECT COUNT(*) FROM page) as page_count,
    (SELECT COUNT(*) FROM page_aac) as page_aac_relations,
    (SELECT COUNT(*) FROM jpage) as jpage_count;

-- JOIN 방식 샘플 데이터 확인
SELECT
    p.id,
    p.page_number,
    p.content,
    string_agg(a.name, ', ' ORDER BY a.name) as aac_names
FROM page p
LEFT JOIN page_aac pa ON p.id = pa.page_id
LEFT JOIN aac a ON pa.aac_id = a.id
GROUP BY p.id, p.page_number, p.content
ORDER BY p.page_number
LIMIT 5;

-- JSONB 방식 샘플 데이터 확인
SELECT
    id,
    page_number,
    content,
    jsonb_array_length(aacs) as aac_count,
    (SELECT string_agg(aac->>'name', ', ')
     FROM jsonb_array_elements(aacs) AS aac) as aac_names
FROM jpage
ORDER BY page_number
LIMIT 5;
*/