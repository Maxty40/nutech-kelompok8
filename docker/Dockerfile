# Stage 1: Builder - build React frontend (Vite) and install backend runtime dependencies
FROM node:22-alpine AS builder

WORKDIR /usr/src/app

# Install backend production dependencies
COPY package.json package-lock.json* ./
RUN npm ci --omit=dev && npm cache clean --force

# Install frontend dependencies (including Vite build tools) and build static bundle
COPY frontend/package.json frontend/package-lock.json* ./frontend/
RUN cd frontend && if [ -f package-lock.json ]; then npm ci --no-audit --no-fund; else npm install --no-audit --no-fund; fi

COPY frontend ./frontend
RUN cd frontend && npm run build

COPY app ./app

# Stage 2: Production - minimal runtime image running as non-root user
FROM node:22-alpine AS production

ENV NODE_ENV=production \
    PORT=3000

WORKDIR /usr/src/app

COPY --from=builder --chown=node:node /usr/src/app/node_modules ./node_modules
COPY --from=builder --chown=node:node /usr/src/app/package.json ./package.json
COPY --from=builder --chown=node:node /usr/src/app/app ./app
COPY --from=builder --chown=node:node /usr/src/app/frontend/dist ./frontend/dist

USER node

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:3000/health || exit 1

CMD ["node", "app/server.js"]
