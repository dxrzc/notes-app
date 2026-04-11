import { testUtil } from 'test/integration/utils/test.util';

describe('POST /categories', () => {
    describe('No token provided', () => {
        test('should return 401 and Unauthorized message', async () => {
            const response = await testUtil.client
                .post(testUtil.endpoints.createCategory)
                .send({ name: testUtil.categorySeed.name });
            expect(response.status).toBe(401);
            expect(response.body.message).toBe('Unauthorized');
        });
    });

    describe('Category name already exists (same user)', () => {
        test('should return 409 and "Name already exists" error message', async () => {
            const registerResponse = await testUtil.client
                .post(testUtil.endpoints.register)
                .send(testUtil.userSeed.userInput);
            const token = registerResponse.body.token as string;
            const categoryData = { name: testUtil.categorySeed.name };
            await testUtil.client
                .post(testUtil.endpoints.createCategory)
                .set('Authorization', `Bearer ${token}`)
                .send(categoryData);
            const response = await testUtil.client
                .post(testUtil.endpoints.createCategory)
                .set('Authorization', `Bearer ${token}`)
                .send(categoryData);
            expect(response.status).toBe(409);
            expect(response.body.message).toBe('Name already exists');
        });
    });

    describe('Category name already exists (different user)', () => {
        test('should return 201', async () => {
            const categoryData = { name: testUtil.categorySeed.name };
            const firstRegister = await testUtil.client
                .post(testUtil.endpoints.register)
                .send(testUtil.userSeed.userInput);
            const firstToken = firstRegister.body.token as string;
            const secondRegister = await testUtil.client
                .post(testUtil.endpoints.register)
                .send(testUtil.userSeed.userInput);
            const secondToken = secondRegister.body.token as string;
            await testUtil.client
                .post(testUtil.endpoints.createCategory)
                .set('Authorization', `Bearer ${firstToken}`)
                .send(categoryData);
            const response = await testUtil.client
                .post(testUtil.endpoints.createCategory)
                .set('Authorization', `Bearer ${secondToken}`)
                .send(categoryData);
            expect(response.status).toBe(201);
        });
    });

    describe('Category created successfully', () => {
        test('should save category in db with createdBy set to creator id', async () => {
            const registerResponse = await testUtil.client
                .post(testUtil.endpoints.register)
                .send(testUtil.userSeed.userInput);
            const token = registerResponse.body.token as string;
            const userId = registerResponse.body.user.id as string;
            const categoryData = { name: testUtil.categorySeed.name };
            const response = await testUtil.client
                .post(testUtil.endpoints.createCategory)
                .set('Authorization', `Bearer ${token}`)
                .send(categoryData);
            expect(response.status).toBe(201);
            const categoryInDb = await testUtil.categoryRepository.findOne({
                where: { id: response.body.id },
            });
            expect(categoryInDb).toBeDefined();
            expect(categoryInDb!.name).toBe(categoryData.name);
            expect(categoryInDb!.createdBy).toBe(userId);
        });
    });

    describe('Category name does not meet regex requirements', () => {
        test('should return 400 and "name must match /^[a-z0-9_]+$/ regular expression" error message', async () => {
            const registerResponse = await testUtil.client
                .post(testUtil.endpoints.register)
                .send(testUtil.userSeed.userInput);
            const token = registerResponse.body.token as string;
            const response = await testUtil.client
                .post(testUtil.endpoints.createCategory)
                .set('Authorization', `Bearer ${token}`)
                .send({ name: 'Invalid Name!' });
            expect(response.status).toBe(400);
            expect(response.body.message).toBe('Name must match /^[a-z0-9_]+$/ regular expression');
        });
    });
});
