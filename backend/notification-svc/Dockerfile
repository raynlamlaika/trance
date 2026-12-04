# --- Stage 1: Build ---
FROM node:22-alpine AS buildstage

WORKDIR /usr/src/app

# Required by Prisma on Alpine Linux
RUN apk add --no-cache openssl

COPY package*.json ./
RUN npm install

COPY . .

# Generate Prisma Client (requires your prisma/schema.prisma to exist)
RUN DATABASE_URL="postgresql://dummy:dummy@localhost:5432/dummy" npx prisma generate

# --- Stage 2: Production ---
FROM node:22-alpine AS productionstage

WORKDIR /usr/src/app

ENV NODE_ENV=production
RUN apk add --no-cache openssl

# Copy all built artifacts from the build stage
COPY --from=buildstage /usr/src/app ./

EXPOSE 8001

CMD ["node", "src/app.js"]