.DEFAULT_GOAL := help

COMPOSE ?= docker compose
FRONTEND_DIR := front-end/fornt-tranc
SERVICE ?=

.PHONY: help setup-env config build up up-detached down stop restart ps logs \
	frontend-install frontend-dev frontend-build frontend-lint frontend-preview

help:
	@printf '%s\n' \
		'Project commands:' \
		'  make setup-env       Generate per-service environment files' \
		'  make config          Validate Docker Compose configuration' \
		'  make build           Build all Docker Compose services' \
		'  make up              Build and start services in the foreground' \
		'  make up-detached     Build and start services in the background' \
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
