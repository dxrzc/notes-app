import { ArgumentMetadata, BadRequestException, ValidationPipe } from '@nestjs/common';
import { VALIDATION_PIPE_OPTIONS } from 'src/common/config/validation-pipe.config';
import { FilterNotesDto } from 'src/notes/dtos/filter-notes.dto';

const metadata: ArgumentMetadata = {
    metatype: FilterNotesDto,
    type: 'query',
};
const pipe = new ValidationPipe(VALIDATION_PIPE_OPTIONS);

const validUuid = '123e4567-e89b-4d3c-a456-426614174000';

describe('FilterNotesDto', () => {
    describe('Valid data', () => {
        test('validation should pass with no filters', async () => {
            const data = {};
            await expect(pipe.transform(data, metadata)).resolves.toBeDefined();
        });

        test('validation should pass with isArchived=true', async () => {
            const data = { isArchived: 'true' };
            await expect(pipe.transform(data, metadata)).resolves.toEqual({ isArchived: true });
        });

        test('validation should pass with isArchived=false', async () => {
            const data = { isArchived: 'false' };
            await expect(pipe.transform(data, metadata)).resolves.toEqual({ isArchived: false });
        });

        test('validation should pass with categoryId', async () => {
            const data = { categoryId: validUuid };
            await expect(pipe.transform(data, metadata)).resolves.toBeDefined();
        });

        test('validation should pass with both isArchived and categoryId', async () => {
            const data = { isArchived: 'true', categoryId: validUuid };
            const result = await pipe.transform(data, metadata);
            expect(result.isArchived).toBe(true);
            expect(result.categoryId).toBe(validUuid);
        });
    });

    describe('isArchived', () => {
        describe('is not a boolean string', () => {
            test('validation should fail', async () => {
                const data = { isArchived: 'not-a-boolean' };
                await expect(pipe.transform(data, metadata)).rejects.toThrow(BadRequestException);
            });
        });
    });

    describe('categoryId', () => {
        describe('is not a valid UUID', () => {
            test('validation should fail', async () => {
                const data = { categoryId: 'not-a-uuid' };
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
