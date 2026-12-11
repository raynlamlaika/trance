# Stage 1: Build frontend with Vite
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .

RUN npm run build

# Stage 2: Nginx serves built frontend + proxies to backends
FROM nginx:alpine

ARG MKCERT_VERSION=v1.4.4

RUN apk add --no-cache ca-certificates nss-tools wget \
 && arch="$(uname -m)" \
 && case "$arch" in \
      x86_64) mkcert_arch=amd64 ;; \
      aarch64) mkcert_arch=arm64 ;; \
      *) echo "Unsupported architecture: $arch" >&2; exit 1 ;; \
    esac \
 && wget -q -O /usr/local/bin/mkcert \
      "https://github.com/FiloSottile/mkcert/releases/download/${MKCERT_VERSION}/mkcert-${MKCERT_VERSION}-linux-${mkcert_arch}" \
 && chmod +x /usr/local/bin/mkcert

COPY docker-entrypoint.sh /usr/local/bin/docker-entrypoint.sh
RUN chmod +x /usr/local/bin/docker-entrypoint.sh

COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80 443

ENTRYPOINT ["/usr/local/bin/docker-entrypoint.sh"]
