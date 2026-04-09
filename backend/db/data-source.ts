import { DataSource } from 'typeorm';

export default new DataSource({
    migrations: ['dist/db/migrations/*.js'],
    url: process.env.POSTGRES_URI,
    synchronize: false,
    type: 'postgres',
});
