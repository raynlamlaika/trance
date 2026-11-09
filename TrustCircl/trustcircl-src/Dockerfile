FROM node:22-alpine AS buildstage

WORKDIR /usr/src/app

COPY package*.json ./

RUN npm install

COPY . .


FROM node:22-alpine AS productionstage

WORKDIR /usr/src/app

ENV NODE_ENV=production

COPY --from=buildstage /usr/src/app ./

CMD ["node", "index.js"]
