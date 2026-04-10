import { PostgreSqlContainer } from '@testcontainers/postgresql';
import { exec as execCb } from 'child_process';
import { promisify } from 'util';

const exec = promisify(execCb);
export default async function () {
    const psqlContainer = await new PostgreSqlContainer('postgres:17.5-alpine')
        .withDatabase('notes-app-template')
        .withTmpFs({ '/var/lib/postgresql/data': 'rw' })
        .start();
    const connectionUri = psqlContainer.getConnectionUri();
    process.env.POSTGRES_URI = connectionUri;
    await exec(`npx typeorm-ts-node-commonjs migration:run -d db/data-source.ts`, {
        env: { ...process.env, POSTGRES_URI: connectionUri },
        cwd: process.cwd(),
    });
    globalThis.__DB_CONTAINER__ = psqlContainer;
}
