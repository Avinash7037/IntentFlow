FROM node:24-bookworm-slim AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY frontend ./frontend
COPY vite.config.js ./
RUN npm run build && npm prune --omit=dev

FROM node:24-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production HOST=0.0.0.0 PORT=5173
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY backend ./backend
COPY --from=build /app/package.json .
USER node
EXPOSE 5173
CMD ["node","backend/index.js"]


