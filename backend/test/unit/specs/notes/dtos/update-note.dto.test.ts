import { ArgumentMetadata, BadRequestException, ValidationPipe } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { VALIDATION_PIPE_OPTIONS } from 'src/common/config/validation-pipe.config';
import { UpdateNoteDto } from 'src/notes/dtos/update-note.dto';
import { NOTES_POLICY } from 'src/notes/policies/notes.policy';
import { NoteDataGenerator } from 'src/seed/generators/note-data.generator';

const noteData = new NoteDataGenerator();
const metadata: ArgumentMetadata = {
    metatype: UpdateNoteDto,
    type: 'body',
};
const pipe = new ValidationPipe(VALIDATION_PIPE_OPTIONS);

const validUuid = '123e4567-e89b-4d3c-a456-426614174000';

describe('UpdateNoteDto', () => {
    describe('Valid data', () => {
        test('validation should pass with isArchived only', async () => {
            const data = { isArchived: true };
            await expect(pipe.transform(data, metadata)).resolves.toBeDefined();
        });

        test('validation should pass with categoryIds only', async () => {
            const data = { categoryIds: [validUuid] };
            await expect(pipe.transform(data, metadata)).resolves.toBeDefined();
        });

        test('validation should pass with all fields', async () => {
            const data = {
                ...noteData.noteInput,
                categoryIds: [validUuid],
                isArchived: true,
            };
            await expect(pipe.transform(data, metadata)).resolves.toBeDefined();
        });

        test('validation should pass with empty body', async () => {
            const data = {};
            await expect(pipe.transform(data, metadata)).resolves.toBeDefined();
        });

        test('validation should pass with title only', async () => {
            const data = { title: noteData.title };
            await expect(pipe.transform(data, metadata)).resolves.toBeDefined();
        });

        test('validation should pass with content only', async () => {
            const data = { content: noteData.content };
            await expect(pipe.transform(data, metadata)).resolves.toBeDefined();
        });
    });

    describe('isArchived', () => {
        describe('is not a boolean', () => {
            test('validation should fail', async () => {
                const data = { isArchived: 'not-a-boolean' };
                await expect(pipe.transform(data, metadata)).rejects.toThrow(BadRequestException);
            });
        });
    });

    describe('title', () => {
        describe('is too short', () => {
            test('validation should fail', async () => {
                const data = { title: 'a'.repeat(NOTES_POLICY.TITLE.MIN_LENGTH - 1) };
                await expect(pipe.transform(data, metadata)).rejects.toThrow(BadRequestException);
            });
        });

        describe('is too long', () => {
            test('validation should fail', async () => {
                const data = { title: 'a'.repeat(NOTES_POLICY.TITLE.MAX_LENGTH + 1) };
                await expect(pipe.transform(data, metadata)).rejects.toThrow(BadRequestException);
            });
        });

        describe('is not a string', () => {
            test('validation should fail', async () => {
                const data = { title: 12345 };
                await expect(pipe.transform(data, metadata)).rejects.toThrow(BadRequestException);
            });
        });
    });

    describe('content', () => {
        describe('is too long', () => {
            test('validation should fail', async () => {
                const data = { content: 'a'.repeat(NOTES_POLICY.CONTENT.MAX_LENGTH + 1) };
                await expect(pipe.transform(data, metadata)).rejects.toThrow(BadRequestException);
            });
        });

        describe('is not a string', () => {
            test('validation should fail', async () => {
                const data = { content: 99999 };
                await expect(pipe.transform(data, metadata)).rejects.toThrow(BadRequestException);
            });
        });
    });

    describe('categoryIds', () => {
        describe('contains a non-uuid value', () => {
            test('validation should fail', async () => {
                const data = { categoryIds: ['not-a-uuid'] };
                await expect(pipe.transform(data, metadata)).rejects.toThrow(BadRequestException);
            });
        });

        describe('is not an array', () => {
            test('validation should fail', async () => {
                const data = { categoryIds: validUuid };
                await expect(pipe.transform(data, metadata)).rejects.toThrow(BadRequestException);
            });
        });

        describe('contains duplicate UUIDs', () => {
            test('validation should fail', async () => {
                const data = { categoryIds: [validUuid, validUuid] };
                await expect(pipe.transform(data, metadata)).rejects.toThrow(BadRequestException);
            });
        });

        describe('contains too many UUIDs', () => {
            test('validation should fail', async () => {
                const data = {
                    categoryIds: Array.from(
                        { length: NOTES_POLICY.CATEGORY_IDS.MAX_SIZE + 1 },
                        () => randomUUID(),
                    ),
                };
                await expect(pipe.transform(data, metadata)).rejects.toThrow(BadRequestException);
            });
        });
    });

    describe('non-whitelisted property', () => {
        test('validation should fail', async () => {
            const data = { unknownField: 'value' };
            await expect(pipe.transform(data, metadata)).rejects.toThrow(BadRequestException);
        });
    });
});
