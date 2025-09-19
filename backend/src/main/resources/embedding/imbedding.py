import psycopg2
from gensim.models import KeyedVectors
from gensim.models.fasttext import load_facebook_vectors
from tqdm import tqdm
from pathlib import Path
import numpy as np
import heapq
import unicodedata

# 모델 링크
# https://fasttext.cc/docs/en/crawl-vectors.html

# ===== 1. fastText 모델 로드 =====
# 미리 다운로드/압축해제한 cc.ko.300.vec 파일 경로
BASE = Path(__file__).parent  # imbedding.py가 있는 폴더
MODEL_PATH = BASE / "cc.ko.300.bin"

print("🔄 fastText 모델 로드 중...")
model = load_facebook_vectors(str(MODEL_PATH))
print("✅ fastText 모델 로드 완료")

# ===== 2. DB 연결 =====
conn = psycopg2.connect(
    dbname="postgres",
    user="postgres",
    password="my_password",
    host="localhost",
    port=5432
)
cur = conn.cursor()

# AAC 단어 목록 가져오기 (aac 테이블: id, word)
cur.execute("SELECT id, name FROM aac")
aac_list = cur.fetchall()  # [(1,'강아지'), (2,'사과'), ...]
aac_list = [(i, unicodedata.normalize("NFC", w.strip())) for i, w in aac_list]  # 전처리: 한글 정규화 + 공백 제거

print(f"📚 총 {len(aac_list)} 개의 AAC 단어 로드")

K = 3

print(f"📚 유사도 높은 {K} 개의 단어 계산")

# ===== 3. 단어 쌍 유사도 계산 =====
results = []
for i, (id1, w1) in enumerate(tqdm(aac_list)):
    if w1 in model:   # fastText 모델에 단어가 있는 경우만
        for id2, w2 in aac_list[i+1:]:
            if w2 in model:
                sim = model.similarity(w1, w2)
                if sim >= 0.5:   # 임계값 이상만 저장
                    results.append((id1, id2, float(sim)))
    else:
        print("없는 단어: {w1}")

print(f"✅ 유사도 계산 완료: {len(results)} 개 쌍")

# ===== 4. DB에 저장 =====
# aac_similarity 테이블은 (aac_id_a, aac_id_b, sim) PK 구조라고 가정
cur.executemany("""
    INSERT INTO aac_similarity (aac_id_a, aac_id_b, sim)
    VALUES (%s, %s, %s)
    ON CONFLICT (aac_id_a, aac_id_b)
    DO UPDATE SET sim = EXCLUDED.sim
""", results)

conn.commit()
cur.close()
conn.close()

print("🎉 aac_similarity 테이블 업데이트 완료")
