import { testUtil } from 'test/integration/utils/test.util';
import { randomUUID } from 'crypto';

describe('PATCH /notes/:id', () => {
    describe('No token provided', () => {
        test('should return 401 and "Unauthorized" error message', async () => {
            const response = await testUtil.client.patch(
                `${testUtil.endpoints.notes}/${randomUUID()}`,
            );
            expect(response.status).toBe(401);
            expect(response.body.message).toBe('Unauthorized');
        });
    });

    describe('Note archived successfully', () => {
        test('should return 200 and set isArchived to true', async () => {
            const registerResponse = await testUtil.client
                .post(testUtil.endpoints.register)
                .send(testUtil.userSeed.userInput);
            const token = registerResponse.body.token as string;
            const createResponse = await testUtil.client
                .post(testUtil.endpoints.createNote)
                .set('Authorization', `Bearer ${token}`)
                .send(testUtil.noteSeed.noteInput);
            const noteId = createResponse.body.id as string;
            const response = await testUtil.client
                .patch(`${testUtil.endpoints.notes}/${noteId}`)
                .set('Authorization', `Bearer ${token}`)
                .send({ isArchived: true });
            expect(response.status).toBe(200);
            expect(response.body.isArchived).toBe(true);
            const noteInDb = await testUtil.noteRepository.findOne({
                where: { id: noteId },
            });
            expect(noteInDb).toBeDefined();
            expect(noteInDb!.isArchived).toBe(true);
        });
    });

    describe('Note unarchived successfully', () => {
        test('should return 200 and set isArchived to false', async () => {
            const registerResponse = await testUtil.client
                .post(testUtil.endpoints.register)
                .send(testUtil.userSeed.userInput);
            const token = registerResponse.body.token as string;
            const createResponse = await testUtil.client
                .post(testUtil.endpoints.createNote)
                .set('Authorization', `Bearer ${token}`)
                .send(testUtil.noteSeed.noteInput);
            const noteId = createResponse.body.id as string;
            // Archive first
            await testUtil.client
                .patch(`${testUtil.endpoints.notes}/${noteId}`)
                .set('Authorization', `Bearer ${token}`)
                .send({ isArchived: true });
            const response = await testUtil.client
                .patch(`${testUtil.endpoints.notes}/${noteId}`)
                .set('Authorization', `Bearer ${token}`)
                .send({ isArchived: false });
            expect(response.status).toBe(200);
            expect(response.body.isArchived).toBe(false);
            const noteInDb = await testUtil.noteRepository.findOne({
                where: { id: noteId },
            });
            expect(noteInDb).toBeDefined();
            expect(noteInDb!.isArchived).toBe(false);
        });
    });

    describe('Categories updated successfully', () => {
        test('should return 200 and attach categories to the note', async () => {
            const registerResponse = await testUtil.client
                .post(testUtil.endpoints.register)
                .send(testUtil.userSeed.userInput);
            const token = registerResponse.body.token as string;
            const createResponse = await testUtil.client
                .post(testUtil.endpoints.createNote)
                .set('Authorization', `Bearer ${token}`)
                .send(testUtil.noteSeed.noteInput);
            const noteId = createResponse.body.id as string;
            const categoryResponse = await testUtil.client
                .post(testUtil.endpoints.createCategory)
                .set('Authorization', `Bearer ${token}`)
                .send({ name: testUtil.categorySeed.name });
            const categoryId = categoryResponse.body.id as string;
            const response = await testUtil.client
                .patch(`${testUtil.endpoints.notes}/${noteId}`)
                .set('Authorization', `Bearer ${token}`)
                .send({ categoryIds: [categoryId] });
            expect(response.status).toBe(200);
            const noteInDb = await testUtil.noteRepository.findOne({
                where: { id: noteId },
                relations: { categories: true },
            });
            expect(noteInDb).toBeDefined();
            expect(noteInDb!.categories).toHaveLength(1);
            expect(noteInDb!.categories[0].id).toBe(categoryId);
        });
    });

    describe('Categories cleared successfully', () => {
        test('should return 200 and remove all categories from the note', async () => {
            const registerResponse = await testUtil.client
                .post(testUtil.endpoints.register)
                .send(testUtil.userSeed.userInput);
            const token = registerResponse.body.token as string;
            const categoryResponse = await testUtil.client
                .post(testUtil.endpoints.createCategory)
                .set('Authorization', `Bearer ${token}`)
                .send({ name: testUtil.categorySeed.name });
            const categoryId = categoryResponse.body.id as string;
            const createResponse = await testUtil.client
                .post(testUtil.endpoints.createNote)
                .set('Authorization', `Bearer ${token}`)
                .send({ ...testUtil.noteSeed.noteInput, categoryIds: [categoryId] });
            const noteId = createResponse.body.id as string;
            const response = await testUtil.client
                .patch(`${testUtil.endpoints.notes}/${noteId}`)
                .set('Authorization', `Bearer ${token}`)
                .send({ categoryIds: [] });
            expect(response.status).toBe(200);
            const noteInDb = await testUtil.noteRepository.findOne({
                where: { id: noteId },
                relations: { categories: true },
            });
            expect(noteInDb).toBeDefined();
            expect(noteInDb!.categories).toHaveLength(0);
        });
    });

    describe('categoryIds belong to a different user', () => {
        test('should return 404 and "Category with id .. not found" error message', async () => {
            const firstRegister = await testUtil.client
                .post(testUtil.endpoints.register)
                .send(testUtil.userSeed.userInput);
            const firstToken = firstRegister.body.token as string;
            const categoryResponse = await testUtil.client
                .post(testUtil.endpoints.createCategory)
                .set('Authorization', `Bearer ${firstToken}`)
                .send({ name: testUtil.categorySeed.name });
            const categoryId = categoryResponse.body.id as string;
            const secondRegister = await testUtil.client
                .post(testUtil.endpoints.register)
                .send(testUtil.userSeed.userInput);
            const secondToken = secondRegister.body.token as string;
            const createResponse = await testUtil.client
                .post(testUtil.endpoints.createNote)
                .set('Authorization', `Bearer ${secondToken}`)
                .send(testUtil.noteSeed.noteInput);
            const noteId = createResponse.body.id as string;
            const response = await testUtil.client
                .patch(`${testUtil.endpoints.notes}/${noteId}`)
                .set('Authorization', `Bearer ${secondToken}`)
                .send({ categoryIds: [categoryId] });
            expect(response.status).toBe(404);
            expect(response.body.message).toBe(`Category with id ${categoryId} not found`);
        });
    });

    describe('categoryIds do not exist in the database', () => {
        test('should return 404 and "Category with id .. not found" error message', async () => {
            const registerResponse = await testUtil.client
                .post(testUtil.endpoints.register)
                .send(testUtil.userSeed.userInput);
            const token = registerResponse.body.token as string;
            const createResponse = await testUtil.client
                .post(testUtil.endpoints.createNote)
                .set('Authorization', `Bearer ${token}`)
                .send(testUtil.noteSeed.noteInput);
            const noteId = createResponse.body.id as string;
            const nonExistentCategoryId = randomUUID();
            const response = await testUtil.client
                .patch(`${testUtil.endpoints.notes}/${noteId}`)
                .set('Authorization', `Bearer ${token}`)
                .send({ categoryIds: [nonExistentCategoryId] });
            expect(response.status).toBe(404);
            expect(response.body.message).toBe(
                `Category with id ${nonExistentCategoryId} not found`,
            );
        });
    });

    describe('Note does not exist', () => {
        test('should return 404 and "Note with id .. not found" error message', async () => {
            const registerResponse = await testUtil.client
                .post(testUtil.endpoints.register)
                .send(testUtil.userSeed.userInput);
            const token = registerResponse.body.token as string;
            const noteId = randomUUID();
            const response = await testUtil.client
                .patch(`${testUtil.endpoints.notes}/${noteId}`)
                .set('Authorization', `Bearer ${token}`)
                .send({ isArchived: true });
            expect(response.status).toBe(404);
            expect(response.body.message).toBe(`Note with id ${noteId} not found`);
        });
    });

    describe('Note belongs to a different user', () => {
        test('should return 404 and "Note with id .. not found" error message', async () => {
            const firstRegister = await testUtil.client
                .post(testUtil.endpoints.register)
                .send(testUtil.userSeed.userInput);
            const firstToken = firstRegister.body.token as string;
            const createResponse = await testUtil.client
                .post(testUtil.endpoints.createNote)
                .set('Authorization', `Bearer ${firstToken}`)
                .send(testUtil.noteSeed.noteInput);
            const noteId = createResponse.body.id as string;
            const secondRegister = await testUtil.client
                .post(testUtil.endpoints.register)
                .send(testUtil.userSeed.userInput);
            const secondToken = secondRegister.body.token as string;
            const response = await testUtil.client
                .patch(`${testUtil.endpoints.notes}/${noteId}`)
                .set('Authorization', `Bearer ${secondToken}`)
                .send({ isArchived: true });
            expect(response.status).toBe(404);
            expect(response.body.message).toBe(`Note with id ${noteId} not found`);
        });
    });

    describe('Invalid note id format', () => {
        test('should return 400 and "Validation failed (uuid is expected)" error message', async () => {
            const registerResponse = await testUtil.client
                .post(testUtil.endpoints.register)
                .send(testUtil.userSeed.userInput);
            const token = registerResponse.body.token as string;
            const response = await testUtil.client
                .patch(`${testUtil.endpoints.notes}/not-a-uuid`)
                .set('Authorization', `Bearer ${token}`)
                .send({ isArchived: true });
            expect(response.status).toBe(400);
            expect(response.body.message).toBe('Validation failed (uuid is expected)');
        });
    });

    describe('isArchived is not a boolean', () => {
        test('should return 400 error message', async () => {
            const registerResponse = await testUtil.client
                .post(testUtil.endpoints.register)
                .send(testUtil.userSeed.userInput);
            const token = registerResponse.body.token as string;
            const createResponse = await testUtil.client
                .post(testUtil.endpoints.createNote)
                .set('Authorization', `Bearer ${token}`)
                .send(testUtil.noteSeed.noteInput);
            const noteId = createResponse.body.id as string;
            const response = await testUtil.client
                .patch(`${testUtil.endpoints.notes}/${noteId}`)
                .set('Authorization', `Bearer ${token}`)
                .send({ isArchived: 'not-a-boolean' });
            expect(response.status).toBe(400);
        });
    });
});
