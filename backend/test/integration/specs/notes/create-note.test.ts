import { testUtil } from 'test/integration/utils/test.util';
import { randomUUID } from 'crypto';

describe('POST /notes', () => {
    describe('No token provided', () => {
        test('should return 401 and Unauthorized error message', async () => {
            const response = await testUtil.client
                .post(testUtil.endpoints.createNote)
                .send(testUtil.noteSeed.noteInput);
            expect(response.status).toBe(401);
            expect(response.body.message).toBe('Unauthorized');
        });
    });

    describe('Note created successfully (no categories)', () => {
        test('should save note in db with createdBy set to creator id', async () => {
            const registerResponse = await testUtil.client
                .post(testUtil.endpoints.register)
                .send(testUtil.userSeed.userInput);
            const token = registerResponse.body.token as string;
            const userId = registerResponse.body.user.id as string;
            const noteData = testUtil.noteSeed.noteInput;
            const response = await testUtil.client
                .post(testUtil.endpoints.createNote)
                .set('Authorization', `Bearer ${token}`)
                .send(noteData);
            expect(response.status).toBe(201);
            const noteInDb = await testUtil.noteRepository.findOne({
                where: { id: response.body.id },
            });
            expect(noteInDb).toBeDefined();
            expect(noteInDb!.title).toBe(noteData.title);
            expect(noteInDb!.content).toBe(noteData.content);
            expect(noteInDb!.createdBy).toBe(userId);
        });
    });

    describe('Note created successfully (with categories)', () => {
        test('should attach categories when providing valid categoryIds', async () => {
            const registerResponse = await testUtil.client
                .post(testUtil.endpoints.register)
                .send(testUtil.userSeed.userInput);
            const token = registerResponse.body.token as string;
            const categoryResponse = await testUtil.client
                .post(testUtil.endpoints.createCategory)
                .set('Authorization', `Bearer ${token}`)
                .send({ name: testUtil.categorySeed.name });
            const categoryId = categoryResponse.body.id as string;
            const noteData = { ...testUtil.noteSeed.noteInput, categoryIds: [categoryId] };
            const response = await testUtil.client
                .post(testUtil.endpoints.createNote)
                .set('Authorization', `Bearer ${token}`)
                .send(noteData);
            expect(response.status).toBe(201);
            const noteInDb = await testUtil.noteRepository.findOne({
                where: { id: response.body.id },
                relations: { categories: true },
            });
            expect(noteInDb).toBeDefined();
            expect(noteInDb!.categories).toHaveLength(1);
            expect(noteInDb!.categories[0].id).toBe(categoryId);
        });
    });

    describe('Missing title', () => {
        test('should return 400 and "title should not be null or undefined" error message', async () => {
            const registerResponse = await testUtil.client
                .post(testUtil.endpoints.register)
                .send(testUtil.userSeed.userInput);
            const token = registerResponse.body.token as string;
            const response = await testUtil.client
                .post(testUtil.endpoints.createNote)
                .set('Authorization', `Bearer ${token}`)
                .send({ content: testUtil.noteSeed.content });
            expect(response.status).toBe(400);
            expect(response.body.message).toContain('title should not be null or undefined');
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
            const response = await testUtil.client
                .post(testUtil.endpoints.createNote)
                .set('Authorization', `Bearer ${secondToken}`)
                .send({ ...testUtil.noteSeed.noteInput, categoryIds: [categoryId] });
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
            const nonExistentCategoryId = randomUUID();
            const response = await testUtil.client
                .post(testUtil.endpoints.createNote)
                .set('Authorization', `Bearer ${token}`)
                .send({ ...testUtil.noteSeed.noteInput, categoryIds: [nonExistentCategoryId] });
            expect(response.status).toBe(404);
            expect(response.body.message).toBe(
                `Category with id ${nonExistentCategoryId} not found`,
            );
        });
    });

    describe('Note title already exists (same user)', () => {
        test('should return 409 and "title already exists" error message', async () => {
            const registerResponse = await testUtil.client
                .post(testUtil.endpoints.register)
                .send(testUtil.userSeed.userInput);
            const token = registerResponse.body.token as string;
            const noteData = testUtil.noteSeed.noteInput;
            await testUtil.client
                .post(testUtil.endpoints.createNote)
                .set('Authorization', `Bearer ${token}`)
                .send(noteData);
            const response = await testUtil.client
                .post(testUtil.endpoints.createNote)
                .set('Authorization', `Bearer ${token}`)
                .send({ ...noteData, content: testUtil.noteSeed.content });
            expect(response.status).toBe(409);
            expect(response.body.message).toBe('title already exists');
        });
    });

    describe('Note title already exists (different user)', () => {
        test('should return 201', async () => {
            const noteTitle = testUtil.noteSeed.title;
            const firstRegister = await testUtil.client
                .post(testUtil.endpoints.register)
                .send(testUtil.userSeed.userInput);
            const firstToken = firstRegister.body.token as string;
            const secondRegister = await testUtil.client
                .post(testUtil.endpoints.register)
                .send(testUtil.userSeed.userInput);
            const secondToken = secondRegister.body.token as string;
            await testUtil.client
                .post(testUtil.endpoints.createNote)
                .set('Authorization', `Bearer ${firstToken}`)
                .send({ title: noteTitle, content: testUtil.noteSeed.content });
            const response = await testUtil.client
                .post(testUtil.endpoints.createNote)
                .set('Authorization', `Bearer ${secondToken}`)
                .send({ title: noteTitle, content: testUtil.noteSeed.content });
            expect(response.status).toBe(201);
        });
    });

    describe('categoryIds contains duplicate UUIDs', () => {
        test('should return 400 and "All categoryIds\'s elements must be unique" error message', async () => {
            const registerResponse = await testUtil.client
                .post(testUtil.endpoints.register)
                .send(testUtil.userSeed.userInput);
            const token = registerResponse.body.token as string;
            const categoryResponse = await testUtil.client
                .post(testUtil.endpoints.createCategory)
                .set('Authorization', `Bearer ${token}`)
                .send({ name: testUtil.categorySeed.name });
            const categoryId = categoryResponse.body.id as string;
            const response = await testUtil.client
                .post(testUtil.endpoints.createNote)
                .set('Authorization', `Bearer ${token}`)
                .send({
                    ...testUtil.noteSeed.noteInput,
                    categoryIds: [categoryId, categoryId],
                });
            expect(response.status).toBe(400);
            expect(response.body.message).toBe("All categoryIds's elements must be unique");
        });
    });
});
