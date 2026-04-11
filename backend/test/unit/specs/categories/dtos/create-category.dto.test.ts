import { ArgumentMetadata, BadRequestException, ValidationPipe } from '@nestjs/common';
import { CreateCategoryDto } from 'src/categories/dtos/create-category.dto';
import { CATEGORIES_POLICY } from 'src/categories/policies/categories.policy';
import { VALIDATION_PIPE_OPTIONS } from 'src/common/config/validation-pipe.config';
import { CategoryDataGenerator } from 'src/seed/generators/category-data.generator';

const categoryData = new CategoryDataGenerator();
const metadata: ArgumentMetadata = {
    metatype: CreateCategoryDto,
    type: 'body',
};
const pipe = new ValidationPipe(VALIDATION_PIPE_OPTIONS);

describe('CategoryDto', () => {
    describe('Valid data', () => {
        test('validation should pass', async () => {
            const data = { name: categoryData.name };
            await expect(pipe.transform(data, metadata)).resolves.toBeDefined();
        });
    });

    describe('name', () => {
        describe('is too short', () => {
            test('validation should fail', async () => {
                const data = { name: 'a'.repeat(CATEGORIES_POLICY.NAME.MIN_LENGTH - 1) };
                await expect(pipe.transform(data, metadata)).rejects.toThrow(BadRequestException);
            });
        });

        describe('is too long', () => {
            test('validation should fail', async () => {
                const data = { name: 'a'.repeat(CATEGORIES_POLICY.NAME.MAX_LENGTH + 1) };
                await expect(pipe.transform(data, metadata)).rejects.toThrow(BadRequestException);
            });
        });

        describe('does not match regex (contains uppercase)', () => {
            test('validation should fail', async () => {
                const data = { name: 'ValidCategory' };
                await expect(pipe.transform(data, metadata)).rejects.toThrow(BadRequestException);
            });
        });

        describe('does not match regex (contains special characters)', () => {
            test('validation should fail', async () => {
                const data = { name: 'category@name' };
                await expect(pipe.transform(data, metadata)).rejects.toThrow(BadRequestException);
            });
        });

        describe('is not a string', () => {
            test('validation should fail', async () => {
                const data = { name: 12345 };
                await expect(pipe.transform(data, metadata)).rejects.toThrow(BadRequestException);
            });
        });

        describe('is not defined', () => {
            test('validation should fail', async () => {
                const data = {};
                await expect(pipe.transform(data, metadata)).rejects.toThrow(BadRequestException);
            });
        });
    });
});
