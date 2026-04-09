dev\:backend:
	docker compose up --attach migrate --attach backend

db\:migration\:revert:
	docker compose run --rm revert-migrate