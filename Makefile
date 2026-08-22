# Sufyan Store - developer shortcuts
.PHONY: help up down logs seed migrate ps clean

help:
	@echo "make up      - build & start the full docker-compose stack"
	@echo "make down    - stop the stack"
	@echo "make logs    - tail all container logs"
	@echo "make migrate - run prisma migrations inside the api container"
	@echo "make seed    - seed demo data inside the api container"
	@echo "make ps      - list running services"
	@echo "make clean   - stop stack and remove volumes (DANGER: wipes DB)"

up:
	docker compose up -d --build

down:
	docker compose down

logs:
	docker compose logs -f

migrate:
	docker compose exec api npx prisma migrate deploy

seed:
	docker compose exec api npm run prisma:seed

ps:
	docker compose ps

clean:
	docker compose down -v
