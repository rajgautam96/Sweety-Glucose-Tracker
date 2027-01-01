FROM node:24-bookworm-slim AS ui
WORKDIR /app/client
COPY client/package*.json ./
RUN npm ci
COPY client/ ./
RUN npm run build

FROM node:24-bookworm-slim
WORKDIR /app/server
ENV NODE_ENV=production
COPY server/package*.json ./
RUN npm ci --omit=dev
COPY server/src ./src
COPY server/scripts/seed.js ./scripts/seed.js
COPY --from=ui /app/client/dist /app/client/dist
USER node
EXPOSE 5000
CMD ["node","src/server.js"]
