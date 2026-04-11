import { AUTH_MESSAGES } from 'src/auth/messages/auth.messages';
import { testUtil } from 'test/integration/utils/test.util';

describe('POST auth/login', () => {
    describe('Successful login', () => {
        test('return 201 status code with token and user', async () => {
            const userData = testUtil.userSeed.userInput;
            await testUtil.client.post(testUtil.endpoints.register).send(userData);
            const response = await testUtil.client.post(testUtil.endpoints.login).send(userData);
            expect(response.status).toBe(201);
            expect(response.body.token).toBeDefined();
            expect(response.body.user).toBeDefined();
            expect(response.body.user.username).toBe(userData.username);
        });

        test('password not in response', async () => {
            const userData = testUtil.userSeed.userInput;
            await testUtil.client.post(testUtil.endpoints.register).send(userData);
            const response = await testUtil.client.post(testUtil.endpoints.login).send(userData);
            expect(response.status).toBe(201);
            expect(response.body.user.password).toBeUndefined();
        });

        test('return a valid token', async () => {
            const userData = testUtil.userSeed.userInput;
            const registerResponse = await testUtil.client
                .post(testUtil.endpoints.register)
                .send(userData);
            const response = await testUtil.client.post(testUtil.endpoints.login).send(userData);
            expect(response.status).toBe(201);
            const decodedToken = await testUtil.jwtService.verify(<string>response.body.token);
            expect(decodedToken).toBeDefined();
            expect(decodedToken.id).toBe(registerResponse.body.user.id);
        });
    });

    describe('Invalid credentials', () => {
        test('wrong password returns 401 with Invalid credentials', async () => {
            const userData = testUtil.userSeed.userInput;
            await testUtil.client.post(testUtil.endpoints.register).send(userData);
            const response = await testUtil.client
                .post(testUtil.endpoints.login)
                .send({ username: userData.username, password: 'wrongpassword1' });
            expect(response.status).toBe(401);
            expect(response.body.message).toBe(AUTH_MESSAGES.INVALID_CREDENTIALS);
        });

        test('non-existent user returns 401 with Invalid credentials', async () => {
            const response = await testUtil.client
                .post(testUtil.endpoints.login)
                .send({ username: 'nouser', password: 'somepassword1' });
            expect(response.status).toBe(401);
            expect(response.body.message).toBe(AUTH_MESSAGES.INVALID_CREDENTIALS);
        });
    });

    describe('Password not provided', () => {
        test('return 400 status code and "Password should not be null or undefined" error message', async () => {
            const userData = testUtil.userSeed.userInput;
            await testUtil.client.post(testUtil.endpoints.register).send(userData);
            const response = await testUtil.client
                .post(testUtil.endpoints.login)
                .send({ username: userData.username });
            expect(response.status).toBe(400);
            expect(response.body.message).toContain('Password should not be null or undefined');
        });
    });

    describe('Constraint violations return same error as invalid credentials', () => {
        test('password too short returns 401 with Invalid credentials', async () => {
            const response = await testUtil.client
                .post(testUtil.endpoints.login)
                .send({ username: testUtil.userSeed.username, password: 'short' });
            expect(response.status).toBe(401);
            expect(response.body.message).toBe(AUTH_MESSAGES.INVALID_CREDENTIALS);
        });

        test('password too long returns 401 with Invalid credentials', async () => {
            const response = await testUtil.client
                .post(testUtil.endpoints.login)
                .send({ username: testUtil.userSeed.username, password: 'a'.repeat(129) });
            expect(response.status).toBe(401);
            expect(response.body.message).toBe(AUTH_MESSAGES.INVALID_CREDENTIALS);
        });

        test('username too short returns 401 with Invalid credentials', async () => {
            const response = await testUtil.client
                .post(testUtil.endpoints.login)
                .send({ username: 'ab', password: testUtil.userSeed.password });
            expect(response.status).toBe(401);
            expect(response.body.message).toBe(AUTH_MESSAGES.INVALID_CREDENTIALS);
        });

        test('username with invalid characters returns 401 with Invalid credentials', async () => {
            const response = await testUtil.client
                .post(testUtil.endpoints.login)
                .send({ username: 'User@Name', password: testUtil.userSeed.password });
            expect(response.status).toBe(401);
            expect(response.body.message).toBe(AUTH_MESSAGES.INVALID_CREDENTIALS);
        });
    });
});
