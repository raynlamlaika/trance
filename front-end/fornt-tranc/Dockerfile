# Stage 1: Build frontend with Vite
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
ARG VITE_API_URL
ARG VITE_M2_API_URL
ARG VITE_M5_API_URL
ARG VITE_TRUSTCIRCLE_API_URL
ARG VITE_WS_URL

ENV VITE_API_URL=$VITE_API_URL
ENV VITE_M2_API_URL=$VITE_M2_API_URL
ENV VITE_M5_API_URL=$VITE_M5_API_URL
ENV VITE_TRUSTCIRCLE_API_URL=$VITE_TRUSTCIRCLE_API_URL
ENV VITE_WS_URL=$VITE_WS_URL

RUN npm run build

# Stage 2: Nginx serves built frontend + proxies to backends
FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
