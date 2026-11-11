FROM node:22-alpine AS buildstage

WORKDIR /usr/src/app

COPY package*.json ./
RUN apk add --no-cache openssl


RUN npm install

COPY . .

# Generate Prisma Client
RUN npx prisma generate


FROM node:22-alpine AS productionstage

WORKDIR /usr/src/app

ENV NODE_ENV=production

COPY --from=buildstage /usr/src/app ./

EXPOSE 3000


CMD ["node", "index.js"]
