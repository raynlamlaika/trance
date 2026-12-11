.DEFAULT_GOAL := help

COMPOSE = docker compose

.PHONY: help setup-env config build up up-detached down ps logs

help:
	@echo "make setup-env        Create the service .env files"
	@echo "make config           Check the Docker Compose configuration"
	@echo "make build            Build the Docker images"
	@echo "make up               Build and start the app in the terminal"
	@echo "make up-detached      Build and start the app in the background"
	@echo "make down             Stop and remove the app containers"
	@echo "make ps               Show running containers"
	@echo "make logs             Follow logs from all services"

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

ps:
	$(COMPOSE) ps

logs:
	$(COMPOSE) logs --follow --tail=100
