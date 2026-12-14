FROM node:22-alpine AS buildstage

WORKDIR /usr/src/app

COPY package*.json ./
RUN apk add --no-cache openssl


RUN npm install

COPY . .

# Generate Prisma Client
RUN npx prisma generate --config prisma7.config.js


FROM node:22-alpine AS productionstage

WORKDIR /usr/src/app

ENV NODE_ENV=production

RUN apk add --no-cache openssl

COPY --from=buildstage /usr/src/app ./

EXPOSE 3000


CMD ["sh", "./start.sh", "node", "index.js"]
