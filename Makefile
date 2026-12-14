.DEFAULT_GOAL := help

COMPOSE = docker compose
SERVICE ?=

# Every .env file that docker-compose.yml loads.
ENV_FILES = .env \
	backend/auth/.env \
	backend/notification-svc/.env \
	backend/pool_svc/.env \
	backend/loan-svc/.env \
	backend/TrustCircl/.env \
	backend/TC_Scheduler/.env

.PHONY: help check-env config build up up-detached down ps logs

help:
	@echo "make up            Build and start the app in the terminal"
	@echo "make up-detached   Build and start the app in the background"
	@echo "make config        Check the Docker Compose configuration"
	@echo "make build         Build the service images"
	@echo "make down          Stop and remove the app containers"
	@echo "make ps            Show running containers"
	@echo "make logs          Follow logs (optional: SERVICE=name)"

# Stop early with a clear message instead of a Compose error.
check-env:
	@for f in $(ENV_FILES); do \
		[ -f "$$f" ] || { echo "Missing $$f: copy it from $$f.example (see README, Instructions)."; exit 1; }; \
	done

config: check-env
	$(COMPOSE) config --quiet

build: check-env
	$(COMPOSE) build

up: check-env
	$(COMPOSE) up --build

up-detached: check-env
	$(COMPOSE) up --build --detach

down:
	$(COMPOSE) down

ps:
	$(COMPOSE) ps

logs:
	$(COMPOSE) logs --follow --tail=100 $(SERVICE)
