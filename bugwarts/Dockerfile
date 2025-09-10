# 멀티 스테이지 빌드
# Stage 1: React 앱 빌드
FROM node:18-alpine AS builder

# 작업 디렉터리 설정
WORKDIR /app

# package.json과 package-lock.json 복사 (캐시 최적화)
COPY package*.json ./

# 의존성 설치
RUN npm ci --only=production

# 소스 코드 복사
COPY . .

# React 앱 빌드
RUN npm run build

# Stage 2: Nginx로 정적 파일 서빙
FROM nginx:alpine

# 빌드된 파일을 nginx의 기본 디렉터리로 복사
COPY --from=builder /app/build /usr/share/nginx/html

# 커스텀 nginx 설정 파일 복사 (선택사항)
COPY nginx.conf /etc/nginx/nginx.conf

# 80 포트 노출
EXPOSE 80

# nginx 실행 (기본 CMD이므로 생략 가능)
CMD ["nginx", "-g", "daemon off;"]