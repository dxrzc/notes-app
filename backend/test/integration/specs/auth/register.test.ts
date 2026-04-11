import { testUtil } from 'test/integration/utils/test.util';

describe('POST auth/register', () => {
    describe('User registered successfully', () => {
        test('user should be created in db', async () => {
            const userData = testUtil.userSeed.userInput;
            await testUtil.client.post(testUtil.endpoints.register).send(userData);
            const userInDb = await testUtil.userRepository.findOne({
                where: { username: userData.username },
            });
            expect(userInDb).toBeDefined();
        });

        test('password should be hashed before saving to db', async () => {
            const userData = testUtil.userSeed.userInput;
            await testUtil.client.post(testUtil.endpoints.register).send(userData);
            const userInDb = await testUtil.userRepository.findOne({
                where: { username: userData.username },
            });
            expect(userInDb).toBeDefined();
            expect(userInDb!.password).not.toBe(userData.password);
            const isPasswordValid = await testUtil.hashingService.compare(
                userData.password,
                userInDb!.password,
            );
            expect(isPasswordValid).toBe(true);
        });

        test('password not in response', async () => {
            const userData = testUtil.userSeed.userInput;
            const response = await testUtil.client.post(testUtil.endpoints.register).send(userData);
            expect(response.status).toBe(201);
            expect(response.body.user.password).toBeUndefined();
        });

        test('return a valid token', async () => {
            const userData = testUtil.userSeed.userInput;
            const response = await testUtil.client.post(testUtil.endpoints.register).send(userData);
            expect(response.status).toBe(201);
            expect(response.body.token).toBeDefined();
            const decodedToken = await testUtil.jwtService.verify(<string>response.body.token);
            expect(decodedToken).toBeDefined();
            expect(decodedToken.id).toBe(response.body.user.id);
        });
    });

    describe('User already exists', () => {
        test('return 409 status code and "Username already exists" error message', async () => {
            const userData = testUtil.userSeed.userInput;
            await testUtil.client.post(testUtil.endpoints.register).send(userData);
            const response = await testUtil.client.post(testUtil.endpoints.register).send(userData);
            expect(response.status).toBe(409);
            expect(response.body.message).toBe('Username already exists');
        });
    });

    describe('Password too short', () => {
        test('return 400 status code and "Password must be longer than or equal to 8 characters" error message', async () => {
            const userData = { ...testUtil.userSeed.userInput, password: 'abc' };
            const response = await testUtil.client.post(testUtil.endpoints.register).send(userData);
            expect(response.status).toBe(400);
            expect(response.body.message).toBe(
                'Password must be longer than or equal to 8 characters',
            );
        });
    });
});
