import { StartedPostgreSqlContainer } from '@testcontainers/postgresql';

export default async function () {
    const psqlContainer = globalThis.__DB_CONTAINER__ as StartedPostgreSqlContainer | undefined;
    if (psqlContainer) await psqlContainer.stop();
}
