import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddNoteCategoriesTable1775775418855 implements MigrationInterface {
    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            CREATE TABLE note_categories (
                note_id UUID REFERENCES notes(id) ON DELETE CASCADE,
                category_id UUID REFERENCES categories(id) ON DELETE CASCADE,
                CONSTRAINT note_categories_pk PRIMARY KEY (note_id, category_id)
            );
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE note_categories;`);
    }
}
