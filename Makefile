frontend\:dev:
	docker compose up --attach frontend

frontend\:dev\:build:
	docker compose up --attach frontend	 --build

backend\:dev:
	docker compose up --attach migrate --attach backend

backend\:dev\:build:
	docker compose up --attach migrate --attach backend	--build

db\:migration\:revert:
	docker compose run --rm revert-migrate

backend\:test\:integration:
	cd backend && npm run test:integration

backend\:test\:unit:
	cd backend && npm run test:unit