# 베이스 이미지 설정
FROM node:20.9.0

# 작업 디렉토리 설정
WORKDIR /app

# package.json, package-lock.json 복사
COPY package*.json ./

# 의존성 설치
RUN npm install --legacy-peer-deps

# 소스 코드 복사
COPY . .

# 빌드 (필요한 경우)
RUN npm run build

# 애플리케이션 실행
CMD ["npm", "run","start:prod"]
