import { testUtil } from 'test/integration/utils/test.util';
import { registerUser } from 'test/integration/utils/register-user.util';

describe('GET /notes', () => {
    describe('No token provided', () => {
        test('should return 401 and "Unauthorized" error message', async () => {
            const response = await testUtil.client.get(testUtil.endpoints.notes);
            expect(response.status).toBe(401);
            expect(response.body.message).toBe('Unauthorized');
        });
    });

    describe('Return all notes for the user', () => {
        test('should return 200 and an array of notes', async () => {
            const { token } = await registerUser();
            await testUtil.client
                .post(testUtil.endpoints.createNote)
                .set('Authorization', `Bearer ${token}`)
                .send(testUtil.noteSeed.noteInput);
            await testUtil.client
                .post(testUtil.endpoints.createNote)
                .set('Authorization', `Bearer ${token}`)
                .send(testUtil.noteSeed.noteInput);
            const response = await testUtil.client
                .get(testUtil.endpoints.notes)
                .set('Authorization', `Bearer ${token}`);
            expect(response.status).toBe(200);
            expect(response.body).toHaveLength(2);
        });
    });

    describe('Return empty array when user has no notes', () => {
        test('should return 200 and an empty array', async () => {
            const { token } = await registerUser();
            const response = await testUtil.client
                .get(testUtil.endpoints.notes)
                .set('Authorization', `Bearer ${token}`);
            expect(response.status).toBe(200);
            expect(response.body).toHaveLength(0);
        });
    });

    describe('Only return notes belonging to the authenticated user', () => {
        test('should not return notes from other users', async () => {
            const { token: firstToken } = await registerUser();
            const { token: secondToken } = await registerUser();
            await testUtil.client
                .post(testUtil.endpoints.createNote)
                .set('Authorization', `Bearer ${firstToken}`)
                .send(testUtil.noteSeed.noteInput);
            await testUtil.client
                .post(testUtil.endpoints.createNote)
                .set('Authorization', `Bearer ${secondToken}`)
                .send(testUtil.noteSeed.noteInput);
            const response = await testUtil.client
                .get(testUtil.endpoints.notes)
                .set('Authorization', `Bearer ${firstToken}`);
            expect(response.status).toBe(200);
            expect(response.body).toHaveLength(1);
        });
    });

    describe('Filter by isArchived=true', () => {
        test('should return only archived notes', async () => {
            const { token } = await registerUser();
            const createResponse = await testUtil.client
                .post(testUtil.endpoints.createNote)
                .set('Authorization', `Bearer ${token}`)
                .send(testUtil.noteSeed.noteInput);
            const noteId = createResponse.body.id as string;
            await testUtil.client
                .patch(`${testUtil.endpoints.notes}/${noteId}`)
                .set('Authorization', `Bearer ${token}`)
                .send({ isArchived: true });
            await testUtil.client
                .post(testUtil.endpoints.createNote)
                .set('Authorization', `Bearer ${token}`)
                .send(testUtil.noteSeed.noteInput);
            const response = await testUtil.client
                .get(testUtil.endpoints.notes)
                .query({ isArchived: true })
                .set('Authorization', `Bearer ${token}`);
            expect(response.status).toBe(200);
            expect(response.body).toHaveLength(1);
            expect(response.body[0].isArchived).toBe(true);
        });
    });

    describe('Filter by isArchived=false', () => {
        test('should return only unarchived notes', async () => {
            const { token } = await registerUser();
            const createResponse = await testUtil.client
                .post(testUtil.endpoints.createNote)
                .set('Authorization', `Bearer ${token}`)
                .send(testUtil.noteSeed.noteInput);
            const noteId = createResponse.body.id as string;
            await testUtil.client
                .patch(`${testUtil.endpoints.notes}/${noteId}`)
                .set('Authorization', `Bearer ${token}`)
                .send({ isArchived: true });
            await testUtil.client
                .post(testUtil.endpoints.createNote)
                .set('Authorization', `Bearer ${token}`)
                .send(testUtil.noteSeed.noteInput);
            const response = await testUtil.client
                .get(testUtil.endpoints.notes)
                .query({ isArchived: false })
                .set('Authorization', `Bearer ${token}`);
            expect(response.status).toBe(200);
            expect(response.body).toHaveLength(1);
            expect(response.body[0].isArchived).toBe(false);
        });
    });

    describe('Filter by categoryId', () => {
        test('should return only notes with the specified category', async () => {
            const { token } = await registerUser();
            const categoryResponse = await testUtil.client
                .post(testUtil.endpoints.createCategory)
                .set('Authorization', `Bearer ${token}`)
                .send({ name: testUtil.categorySeed.name });
            const categoryId = categoryResponse.body.id as string;
            const noteResponse = await testUtil.client
                .post(testUtil.endpoints.createNote)
                .set('Authorization', `Bearer ${token}`)
                .send({ ...testUtil.noteSeed.noteInput, categoryIds: [categoryId] });
            await testUtil.client
                .post(testUtil.endpoints.createNote)
                .set('Authorization', `Bearer ${token}`)
                .send(testUtil.noteSeed.noteInput);
            const response = await testUtil.client
                .get(testUtil.endpoints.notes)
                .query({ categoryId })
                .set('Authorization', `Bearer ${token}`);
            expect(response.status).toBe(200);
            expect(response.body).toHaveLength(1);
            expect(response.body[0]).toMatchObject({
                id: noteResponse.body.id,
                categories: [{ id: categoryId, name: categoryResponse.body.name }],
            });
        });

        test('should keep all note categories in response after filtering by categoryId', async () => {
            const { token } = await registerUser();
            const firstCategoryResponse = await testUtil.client
                .post(testUtil.endpoints.createCategory)
                .set('Authorization', `Bearer ${token}`)
                .send({ name: testUtil.categorySeed.name });
            const secondCategoryResponse = await testUtil.client
                .post(testUtil.endpoints.createCategory)
                .set('Authorization', `Bearer ${token}`)
                .send({ name: testUtil.categorySeed.name });
            const firstCategoryId = firstCategoryResponse.body.id as string;
            const secondCategoryId = secondCategoryResponse.body.id as string;
            const noteWithTwoCategoriesResponse = await testUtil.client
                .post(testUtil.endpoints.createNote)
                .set('Authorization', `Bearer ${token}`)
                .send({
                    ...testUtil.noteSeed.noteInput,
                    categoryIds: [firstCategoryId, secondCategoryId],
                });
            await testUtil.client
                .post(testUtil.endpoints.createNote)
                .set('Authorization', `Bearer ${token}`)
                .send({
                    ...testUtil.noteSeed.noteInput,
                    categoryIds: [secondCategoryId],
                });
            const response = await testUtil.client
                .get(testUtil.endpoints.notes)
                .query({ categoryId: secondCategoryId })
                .set('Authorization', `Bearer ${token}`);

            expect(response.status).toBe(200);
            const noteWithTwoCategories = response.body.find(
                (note: { id: string }) => note.id === noteWithTwoCategoriesResponse.body.id,
            );
            expect(noteWithTwoCategories).toBeDefined();
            expect(noteWithTwoCategories.categories).toEqual(
                expect.arrayContaining([
                    { id: firstCategoryId, name: firstCategoryResponse.body.name },
                    { id: secondCategoryId, name: secondCategoryResponse.body.name },
                ]),
            );
            expect(noteWithTwoCategories.categories).toHaveLength(2);
        });
    });

    describe('Filter by isArchived and categoryId combined', () => {
        test('should return only archived notes with the specified category', async () => {
            const { token } = await registerUser();
            const categoryResponse = await testUtil.client
                .post(testUtil.endpoints.createCategory)
                .set('Authorization', `Bearer ${token}`)
                .send({ name: testUtil.categorySeed.name });
            const categoryId = categoryResponse.body.id as string;
            // Note 1: has category, archived
            const note1 = await testUtil.client
                .post(testUtil.endpoints.createNote)
                .set('Authorization', `Bearer ${token}`)
                .send({ ...testUtil.noteSeed.noteInput, categoryIds: [categoryId] });
            await testUtil.client
                .patch(`${testUtil.endpoints.notes}/${note1.body.id}`)
                .set('Authorization', `Bearer ${token}`)
                .send({ isArchived: true });
            // Note 2: has category, not archived
            await testUtil.client
                .post(testUtil.endpoints.createNote)
                .set('Authorization', `Bearer ${token}`)
                .send({ ...testUtil.noteSeed.noteInput, categoryIds: [categoryId] });
            // Note 3: no category, archived
            const note3 = await testUtil.client
                .post(testUtil.endpoints.createNote)
                .set('Authorization', `Bearer ${token}`)
                .send(testUtil.noteSeed.noteInput);
            await testUtil.client
                .patch(`${testUtil.endpoints.notes}/${note3.body.id}`)
                .set('Authorization', `Bearer ${token}`)
                .send({ isArchived: true });
            const response = await testUtil.client
                .get(testUtil.endpoints.notes)
                .query({ isArchived: true, categoryId })
                .set('Authorization', `Bearer ${token}`);
            expect(response.status).toBe(200);
            expect(response.body).toHaveLength(1);
            expect(response.body[0].id).toBe(note1.body.id);
        });
    });

    describe('Invalid isArchived query param', () => {
        test('should return 400 error message', async () => {
            const { token } = await registerUser();
            const response = await testUtil.client
                .get(testUtil.endpoints.notes)
                .query({ isArchived: 'not-a-boolean' })
                .set('Authorization', `Bearer ${token}`);
            expect(response.status).toBe(400);
        });
    });

    describe('Invalid categoryId query param', () => {
        test('should return 400 error message', async () => {
            const { token } = await registerUser();
            const response = await testUtil.client
                .get(testUtil.endpoints.notes)
                .query({ categoryId: 'not-a-uuid' })
                .set('Authorization', `Bearer ${token}`);
            expect(response.status).toBe(400);
        });
    });
});
