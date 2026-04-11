import { ArgumentMetadata, BadRequestException, ValidationPipe } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { VALIDATION_PIPE_OPTIONS } from 'src/common/config/validation-pipe.config';
import { CreateNoteDto } from 'src/notes/dtos/create-note.dto';
import { NOTES_POLICY } from 'src/notes/policies/notes.policy';
import { NoteDataGenerator } from 'src/seed/generators/note-data.generator';

const noteData = new NoteDataGenerator();
const metadata: ArgumentMetadata = {
    metatype: CreateNoteDto,
    type: 'body',
};
const pipe = new ValidationPipe(VALIDATION_PIPE_OPTIONS);

const validUuid = '123e4567-e89b-4d3c-a456-426614174000';

describe('CreateNoteDto', () => {
    describe('Valid data', () => {
        test('validation should pass with title and content', async () => {
            const data = noteData.noteInput;
            await expect(pipe.transform(data, metadata)).resolves.toBeDefined();
        });

        test('validation should pass with optional categoryIds', async () => {
            const data = { ...noteData.noteInput, categoryIds: [validUuid] };
            await expect(pipe.transform(data, metadata)).resolves.toBeDefined();
        });

        test('validation should pass without categoryIds', async () => {
            const data = noteData.noteInput;
            await expect(pipe.transform(data, metadata)).resolves.toBeDefined();
        });
    });

    describe('title', () => {
        describe('is too short', () => {
            test('validation should fail', async () => {
                const data = {
                    title: 'a'.repeat(NOTES_POLICY.TITLE.MIN_LENGTH - 1),
                    content: noteData.content,
                };
                await expect(pipe.transform(data, metadata)).rejects.toThrow(BadRequestException);
            });
        });

        describe('is too long', () => {
            test('validation should fail', async () => {
                const data = {
                    title: 'a'.repeat(NOTES_POLICY.TITLE.MAX_LENGTH + 1),
                    content: noteData.content,
                };
                await expect(pipe.transform(data, metadata)).rejects.toThrow(BadRequestException);
            });
        });

        describe('is not a string', () => {
            test('validation should fail', async () => {
                const data = { title: 12345, content: noteData.content };
                await expect(pipe.transform(data, metadata)).rejects.toThrow(BadRequestException);
            });
        });

        describe('is not defined', () => {
            test('validation should fail', async () => {
                const data = { content: noteData.content };
                await expect(pipe.transform(data, metadata)).rejects.toThrow(BadRequestException);
            });
        });
    });

    describe('content', () => {
        describe('is too long', () => {
            test('validation should fail', async () => {
                const data = {
                    title: noteData.title,
                    content: 'a'.repeat(NOTES_POLICY.CONTENT.MAX_LENGTH + 1),
                };
                await expect(pipe.transform(data, metadata)).rejects.toThrow(BadRequestException);
            });
        });

        describe('is not a string', () => {
            test('validation should fail', async () => {
                const data = { title: noteData.title, content: 99999 };
                await expect(pipe.transform(data, metadata)).rejects.toThrow(BadRequestException);
            });
        });

        describe('is not defined', () => {
            test('validation should fail', async () => {
                const data = { title: noteData.title };
                await expect(pipe.transform(data, metadata)).rejects.toThrow(BadRequestException);
            });
        });
    });

    describe('categoryIds', () => {
        describe('contains a non-uuid value', () => {
            test('validation should fail', async () => {
                const data = {
                    ...noteData.noteInput,
                    categoryIds: ['not-a-uuid'],
                };
                await expect(pipe.transform(data, metadata)).rejects.toThrow(BadRequestException);
            });
        });

        describe('is not an array', () => {
            test('validation should fail', async () => {
                const data = {
                    ...noteData.noteInput,
                    categoryIds: validUuid,
                };
                await expect(pipe.transform(data, metadata)).rejects.toThrow(BadRequestException);
            });
        });

        describe('contains duplicate UUIDs', () => {
            test('validation should fail', async () => {
                const data = {
                    ...noteData.noteInput,
                    categoryIds: [validUuid, validUuid],
                };
                await expect(pipe.transform(data, metadata)).rejects.toThrow(BadRequestException);
            });
        });

        describe('contains too many UUIDs', () => {
            test('validation should fail', async () => {
                const data = {
                    ...noteData.noteInput,
                    categoryIds: Array.from(
                        { length: NOTES_POLICY.CATEGORY_IDS.MAX_SIZE + 1 },
                        () => randomUUID(),
                    ),
                };
                await expect(pipe.transform(data, metadata)).rejects.toThrow(BadRequestException);
            });
        });
    });
});
