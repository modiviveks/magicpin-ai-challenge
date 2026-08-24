# magicpin AI Challenge — Vera Production Container
FROM node:20-slim AS builder

WORKDIR /app

# Copy dependency manifests
COPY package.json bun.lock* ./

# Install dependencies
RUN npm install

# Copy source code and dataset
COPY . .

# Build Vite frontend and bundled server
RUN npm run build

# Stage 2: Minimal Production Image
FROM node:20-slim

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000

# Copy built server and static frontend assets
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/dataset ./dataset
COPY --from=builder /app/submission.jsonl ./submission.jsonl
COPY --from=builder /app/bot.py ./bot.py

# Install production dependencies only
RUN npm install --omit=dev

EXPOSE 3000

CMD ["node", "dist/server.cjs"]
