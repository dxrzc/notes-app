import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddNotesTable1775774672244 implements MigrationInterface {
    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            CREATE TABLE notes (
            	id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            	title TEXT NOT NULL,
            	content TEXT NOT NULL,
            	is_archived BOOLEAN NOT NULL DEFAULT FALSE,
            	created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
            	created_by UUID NOT NULL,
            	CONSTRAINT notes_created_by_fk FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE CASCADE,
            	CONSTRAINT notes_title_length_check CHECK (LENGTH(title) BETWEEN 3 AND 50),
                CONSTRAINT notes_content_length_check CHECK (char_length(content) <= 2000),
            	CONSTRAINT notes_owner_title_unique UNIQUE (created_by, title)
            );
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE notes;`);
    }
}
