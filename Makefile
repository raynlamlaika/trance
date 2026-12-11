.DEFAULT_GOAL := help

COMPOSE = docker compose
SERVICE ?=

.PHONY: help config build up up-detached down ps logs

help:
	@echo "make config        Check the Docker Compose configuration"
	@echo "make build         Build the service images"
	@echo "make up            Build and start the app in the terminal"
	@echo "make up-detached   Build and start the app in the background"
	@echo "make down          Stop and remove the app containers"
	@echo "make ps            Show running containers"
	@echo "make logs          Follow logs (optional: SERVICE=name)"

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

ps:
	$(COMPOSE) ps

logs:
	$(COMPOSE) logs --follow --tail=100 $(SERVICE)
