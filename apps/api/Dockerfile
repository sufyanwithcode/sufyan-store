# ---------- Builder ----------
FROM node:20-alpine AS builder
RUN apk add --no-cache openssl libc6-compat
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY prisma ./prisma
RUN npx prisma generate
COPY tsconfig.json ./
COPY src ./src
RUN npm run build

# ---------- Runner ----------
FROM node:20-alpine AS runner
RUN apk add --no-cache openssl libc6-compat
WORKDIR /app
ENV NODE_ENV=production
ENV UPLOAD_DIR=/app/uploads
# copy deps + build artifacts (node_modules retains prisma CLI + ts-node for db push/seed)
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/prisma ./prisma
COPY package*.json ./
COPY docker-entrypoint.sh ./docker-entrypoint.sh
RUN chmod +x docker-entrypoint.sh \
 && mkdir -p /app/uploads \
 && addgroup -g 1001 -S nodejs \
 && adduser -S -u 1001 -G nodejs nodejs \
 && chown -R nodejs:nodejs /app
USER nodejs
EXPOSE 4000
ENTRYPOINT ["./docker-entrypoint.sh"]
