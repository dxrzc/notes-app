dev\:backend:
	docker compose up --attach migrate --attach backend

dev\:backend\:build:
	docker compose up --attach migrate --attach backend	--build

db\:migration\:revert:
	docker compose run --rm revert-migrate

backend\:test\:integration:
	cd backend && npm run test:integration
