import { testUtil } from 'test/integration/utils/test.util';
import { registerUser } from 'test/integration/utils/register-user.util';

describe('GET /categories', () => {
    describe('No token provided', () => {
        test('should return 401 and Unauthorized message', async () => {
            const response = await testUtil.client.get(testUtil.endpoints.createCategory);
            expect(response.status).toBe(401);
            expect(response.body.message).toBe('Unauthorized');
        });
    });

    describe('Return all categories for the user', () => {
        test('should return 200 and an array of categories', async () => {
            const { token } = await registerUser();
            const firstCategoryResponse = await testUtil.client
                .post(testUtil.endpoints.createCategory)
                .set('Authorization', `Bearer ${token}`)
                .send(testUtil.categorySeed.categoryInput);
            const secondCategoryResponse = await testUtil.client
                .post(testUtil.endpoints.createCategory)
                .set('Authorization', `Bearer ${token}`)
                .send(testUtil.categorySeed.categoryInput);
            const response = await testUtil.client
                .get(testUtil.endpoints.createCategory)
                .set('Authorization', `Bearer ${token}`);
            expect(response.status).toBe(200);
            expect(response.body).toHaveLength(2);
            expect(response.body).toEqual(
                expect.arrayContaining([
                    expect.objectContaining({
                        id: firstCategoryResponse.body.id,
                        name: firstCategoryResponse.body.name,
                    }),
                    expect.objectContaining({
                        id: secondCategoryResponse.body.id,
                        name: secondCategoryResponse.body.name,
                    }),
                ]),
            );
        });
    });

    describe('Return empty array when user has no categories', () => {
        test('should return 200 and an empty array', async () => {
            const { token } = await registerUser();
            const response = await testUtil.client
                .get(testUtil.endpoints.createCategory)
                .set('Authorization', `Bearer ${token}`);
            expect(response.status).toBe(200);
            expect(response.body).toHaveLength(0);
        });
    });

    describe('Only return categories belonging to the authenticated user', () => {
        test('should not return categories from other users', async () => {
            const { token: firstToken } = await registerUser();
            const { token: secondToken } = await registerUser();
            const firstCategoryResponse = await testUtil.client
                .post(testUtil.endpoints.createCategory)
                .set('Authorization', `Bearer ${firstToken}`)
                .send(testUtil.categorySeed.categoryInput);
            await testUtil.client
                .post(testUtil.endpoints.createCategory)
                .set('Authorization', `Bearer ${secondToken}`)
                .send(testUtil.categorySeed.categoryInput);
            const response = await testUtil.client
                .get(testUtil.endpoints.createCategory)
                .set('Authorization', `Bearer ${firstToken}`);
            expect(response.status).toBe(200);
            expect(response.body).toHaveLength(1);
            expect(response.body[0]).toMatchObject({
                id: firstCategoryResponse.body.id,
                name: firstCategoryResponse.body.name,
            });
        });
    });
});
