# backend/Dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package.json ./
RUN npm install --only=production
COPY src ./src
COPY openapi.yaml ./openapi.yaml
EXPOSE 3000
CMD ["node", "src/index.js"]