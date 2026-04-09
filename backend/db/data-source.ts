import { DataSource } from 'typeorm';

export default new DataSource({
    migrations: ['./db/migrations/*.ts'],
    url: process.env.POSTGRES_URI,
    synchronize: false,
    type: 'postgres',
});
