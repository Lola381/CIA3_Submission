FROM node:22-alpine AS build
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm install
COPY frontend/ ./
RUN npm run build
FROM node:22-alpine
ENV NODE_ENV=production PORT=5000
WORKDIR /app
COPY backend/package*.json ./
RUN npm install --omit=dev
COPY backend/server.js ./server.js
COPY --from=build /app/frontend/dist ./public
USER node
EXPOSE 5000
CMD ["node", "server.js"]
