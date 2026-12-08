FROM node:20-alpine

WORKDIR /app

# Сначала манифесты — для кэширования слоёв
COPY package*.json ./

RUN npm ci --omit=dev

# Копируем весь код бэкенда
COPY . .

EXPOSE 5000

CMD ["node", "server.js"]