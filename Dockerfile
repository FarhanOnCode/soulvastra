# ═══════════════════════════════════════════════════════════════════════════════
# THE SOUL VASTRA — MULTI-STAGE PRODUCTION DOCKERFILE
# ═══════════════════════════════════════════════════════════════════════════════

# Stage 1: Build the Vite Frontend
FROM node:22-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci --ignore-scripts
COPY . .
RUN npm run build

# Stage 2: Production Server Runner
FROM node:22-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3001

# Install build dependencies for better-sqlite3 native compilation
RUN apk add --no-cache python3 make g++

COPY package*.json ./
RUN npm ci --omit=dev

# Copy built frontend assets and server codebase
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/server ./server
COPY --from=builder /app/public ./public
COPY --from=builder /app/scripts ./scripts

# Persistent storage directories for SQLite and customer uploads
RUN mkdir -p /app/server/data /app/public/uploads /app/backups

EXPOSE 3001

CMD ["node", "server/index.js"]
