import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddUsersTable1775774172044 implements MigrationInterface {
    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            CREATE TABLE users (
	            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
	            username TEXT UNIQUE NOT NULL,
	            password TEXT NOT NULL,	
	            CONSTRAINT users_username_lowercase_check CHECK(LOWER(username) = username),
	            CONSTRAINT users_username_length_check CHECK (LENGTH(username) BETWEEN 5 AND 16),
	            CONSTRAINT users_username_valid_check CHECK (username ~ '^[a-z0-9_]+$')
            );
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE users`);
    }
}
