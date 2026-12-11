# MicroLend Frontend Makefile

# Variables
PACKAGE_MANAGER = npm

# Default target
.DEFAULT_GOAL := help

.PHONY: install dev build preview lint clean fclean re help

install:
	$(PACKAGE_MANAGER) install

dev:
	$(PACKAGE_MANAGER) run dev

build:
	$(PACKAGE_MANAGER) run build

preview: build
	$(PACKAGE_MANAGER) run preview

# lint:
# 	$(PACKAGE_MANAGER) run lint

clean:
	rm -rf dist

fclean: clean
	rm -rf node_modules

re: fclean install dev

help:
	@echo "MicroLend Frontend Commands:"
	@echo "  make install  - Install dependencies"
	@echo "  make dev      - Start the development server"
	@echo "  make build    - Build the project for production"
	@echo "  make preview  - Preview the production build locally"
# 	@echo "  make lint     - Run ESLint/Oxlint"
	@echo "  make clean    - Remove the dist/ folder"
	@echo "  make fclean   - Remove dist/ and node_modules/"
	@echo "  make re       - Full reset: fclean, install, and start dev server"