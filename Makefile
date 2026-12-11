.DEFAULT_GOAL := help

COMPOSE ?= $(shell if docker compose version >/dev/null 2>&1; then echo "docker compose"; elif command -v docker-compose >/dev/null 2>&1; then echo "docker-compose"; else echo "docker compose"; fi)
FRONTEND_DIR := front-end/fornt-tranc
SERVICE ?=
LAN_IP ?= $(shell ./scripts/detect-lan-ip.sh 2>/dev/null)

export LAN_IP

.PHONY: help setup-env config lan-ip build up up-detached down stop restart ps logs \
	frontend-install frontend-dev frontend-build frontend-lint frontend-preview

help:
	@printf '%s\n' \
		'Project commands:' \
		'  make setup-env       Generate per-service environment files' \
		'  make config          Validate Docker Compose configuration' \
		'  make lan-ip          Show the auto-detected LAN IP' \
		'  make build           Build all services (auto-detects LAN_IP)' \
		'  make up              Build/start in foreground (auto-detects LAN_IP)' \
		'  make up-detached     Build/start in background (auto-detects LAN_IP)' \
		'  make down            Stop and remove containers and networks' \
		'  make stop            Stop running containers without removing them' \
		'  make restart         Restart running containers' \
		'  make ps              List service status' \
		'  make logs [SERVICE=name]  Follow logs (all services by default)' \
		'  make frontend-install  Install frontend dependencies' \
		'  make frontend-dev      Start the frontend dev server' \
		'  make frontend-build    Build the frontend' \
		'  make frontend-lint     Run frontend lint' \
		'  make frontend-preview  Preview the production build'

setup-env:
	./scripts/bootstrap-env.sh

config:
	$(COMPOSE) config --quiet

lan-ip:
	@printf '%s\n' "$(LAN_IP)"

build:
	$(COMPOSE) build

up:
	$(COMPOSE) up --build

up-detached:
	$(COMPOSE) up --build --detach

down:
	$(COMPOSE) down

stop:
	$(COMPOSE) stop

restart:
	$(COMPOSE) restart

ps:
	$(COMPOSE) ps

logs:
	$(COMPOSE) logs --follow --tail=100 $(SERVICE)

frontend-install:
	$(MAKE) -C $(FRONTEND_DIR) install

frontend-dev:
	$(MAKE) -C $(FRONTEND_DIR) dev

frontend-build:
	$(MAKE) -C $(FRONTEND_DIR) build

frontend-lint:
	cd $(FRONTEND_DIR) && npm run lint

frontend-preview:
	$(MAKE) -C $(FRONTEND_DIR) preview
