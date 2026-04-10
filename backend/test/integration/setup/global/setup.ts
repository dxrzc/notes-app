import { PostgreSqlContainer } from '@testcontainers/postgresql';

export default async function () {
    const psqlContainer = await new PostgreSqlContainer('postgres:17.5-alpine')
        .withDatabase('notes-app-template')
        .withTmpFs({ '/var/lib/postgresql/data': 'rw' })
        .start();
    const connectionUri = psqlContainer.getConnectionUri();
    process.env.POSTGRES_URI = connectionUri;
    globalThis.__DB_CONTAINER__ = psqlContainer;
}
