# 1. Chọn image Node.js LTS nhẹ
FROM node:20-alpine

# 2. Tạo thư mục làm việc trong container
WORKDIR /app

# 3. Copy package.json và package-lock.json trước
COPY package*.json ./

# 4. Cài dependencies
RUN npm install

# 5. Copy toàn bộ source code
COPY . .

# 6. Expose port backend (ví dụ 3000)
EXPOSE 3000

# 7. Chạy backend ở chế độ dev
CMD ["npm", "run", "dev"]
