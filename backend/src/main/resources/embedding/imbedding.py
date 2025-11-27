import psycopg2
from gensim.models import KeyedVectors
from gensim.models.fasttext import load_facebook_vectors
from tqdm import tqdm
from pathlib import Path
import numpy as np

# 모델 링크
# https://fasttext.cc/docs/en/crawl-vectors.html

# ===== 0) 설정 =====
BASE = Path(__file__).parent
MODEL_PATH = BASE / "cc.ko" / "cc.ko.300.bin"     # 임베딩
DB = dict(
    dbname="mydb",
    user="postgres",
    password="my_password",
    host="localhost",
    port=5432,
)

SRC_DIM = 300           # 원래 차원
DST_DIM = 128           # 축소할 차원
NORMALIZE_L2 = True     # 정규화
BATCH = 1000

# ===== 1) fastText 모델 로드 =====
print("🔄 fastText 모델 로드 중...")
model = load_facebook_vectors(str(MODEL_PATH))
print("✅ fastText 모델 로드 완료 (dim =", model.vector_size, ")")
assert model.vector_size == SRC_DIM, f"모델 차원({model.vector_size})이 {SRC_DIM}과 다름"

# ===== 2) DB 연결 & 준비 =====
conn = psycopg2.connect(**DB)
cur = conn.cursor()

# 확장/컬럼 보증
cur.execute("CREATE EXTENSION IF NOT EXISTS vector;")
cur.execute("""
  ALTER TABLE public.aac
  ADD COLUMN IF NOT EXISTS embedding128 vector(128);
""")
conn.commit()

# AAC 단어 목록
cur.execute("SELECT id, name FROM public.aac ORDER BY id;")
rows = cur.fetchall()
print(f"📚 총 {len(rows)}개 AAC 로드")

# ===== 3) 임베딩 수집 (OOV 제외) =====
ids, vecs = [], []
for _id, w in tqdm(rows, desc="collect"):
    w = w.strip()
    if w in model:              # fastText는 OOV도 서브워드로 만들 수 있음
        v = model[w]            # np.float32 (300,)
        vecs.append(v)
        ids.append(_id)

if not ids:
    raise RuntimeError("모델에서 찾은 단어가 하나도 없습니다. 단어/모델 확인!")

X = np.asarray(vecs, dtype=np.float32)   # (N,300)
print("in-vocab:", X.shape, " / OOV:", len(rows) - len(ids))

# (optional) L2 정규화
if NORMALIZE_L2:
    X = X / (np.linalg.norm(X, axis=1, keepdims=True) + 1e-12)

# ===== 4) PCA 128차원 =====
# scikit-learn 대신 numpy SVD로 가볍게(외부 의존 최소화)
# X -> 평균 제거 -> 상위 128 성분 투영
mu = X.mean(axis=0, keepdims=True)               # (1,300)
Xc = X - mu
# economy SVD: Xc = U S Vt, components = Vt[:DST_DIM]
U, S, Vt = np.linalg.svd(Xc, full_matrices=False)
W = Vt[:DST_DIM]                                 # (128,300)
Z = Xc @ W.T                                     # (N,128)

# ===== 5) PCA(차원 축소 변환) 메타 저장 =====
# 임시 메타 테이블을 생성해서 다시 계산하지 않아도 되도록 저장해둠
cur.execute("""
CREATE TABLE IF NOT EXISTS public.aac_pca_meta (
  id smallint primary key default 1,
  src_dim integer not null,
  dst_dim integer not null,
  normalize_l2 boolean not null,
  mean double precision[],
  components double precision[][]
);
""")
cur.execute("DELETE FROM public.aac_pca_meta WHERE id=1;")
cur.execute(
  "INSERT INTO public.aac_pca_meta (id, src_dim, dst_dim, normalize_l2, mean, components) VALUES (1,%s,%s,%s,%s,%s)",
  (SRC_DIM, DST_DIM, NORMALIZE_L2, mu.astype(np.float64).ravel().tolist(), W.astype(np.float64).tolist())
)
conn.commit()

# ===== 6) 결과 저장 (aac.embedding128) =====
def vec_literal(arr: np.ndarray) -> str:
    # pgvector는 '[x1,x2,...]' 문자열을 잘 받음
    return "[" + ",".join(f"{float(x):.7f}" for x in arr) + "]"

sql = "UPDATE public.aac SET embedding128 = %s::vector WHERE id = %s;"
batch = []
for _id, z in zip(ids, Z):
    batch.append((vec_literal(z), _id))
    if len(batch) >= BATCH:
        cur.executemany(sql, batch)
        conn.commit()
        batch.clear()
if batch:
    cur.executemany(sql, batch)
    conn.commit()

cur.close(); conn.close()
print("🎉 embedding128 저장 완료")
