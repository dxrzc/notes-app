dev:
	docker compose --profile frontend --profile backend up --attach frontend --attach migrate --attach backend

dev\:build:
	docker compose --profile frontend --profile backend up --build --attach frontend --attach migrate --attach backend

frontend\:dev:
	docker compose --profile frontend up --attach frontend

frontend\:dev\:build:
	docker compose --profile frontend up --build --attach frontend

backend\:dev:
	docker compose --profile backend up --attach migrate --attach backend

backend\:dev\:build:
	docker compose --profile backend up --build --attach migrate --attach backend

db\:migration\:revert:
	docker compose run --rm revert-migrate

backend\:test\:integration:
	cd backend && npm run test:integration

backend\:test\:unit:
	cd backend && npm run test:unit