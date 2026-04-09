import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddCategoriesTable1775775347028 implements MigrationInterface {
    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            CREATE TABLE categories(
            	id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            	name TEXT NOT NULL,	
            	created_by UUID NOT NULL,
            	CONSTRAINT categories_name_length_check CHECK (LENGTH(name) BETWEEN 3 AND 50),
            	CONSTRAINT categories_name_valid_check CHECK (name ~ '^[a-z0-9_]+$'),
            	CONSTRAINT categories_created_by_fk FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE CASCADE,
            	CONSTRAINT categories_owner_name_unique UNIQUE (created_by, name)	
            );
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE categories;`);
    }
}
