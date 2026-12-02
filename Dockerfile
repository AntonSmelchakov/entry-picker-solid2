FROM node:24-bookworm-slim

WORKDIR /app

RUN npm install --global pnpm@12.15.0

COPY . .

RUN pnpm install --frozen-lockfile
RUN pnpm -C shared build
RUN pnpm -C frontend build
RUN pnpm -C backend exec tsc --noEmit false --rootDir . --outDir dist

ENV NODE_ENV=production
ENV PORT=3005
ENV FRONTEND_DIR=/app/frontend/dist/client

USER node
EXPOSE 3005

CMD ["node", "backend/dist/app.js"]
