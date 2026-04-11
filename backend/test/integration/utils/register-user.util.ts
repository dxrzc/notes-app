import { testUtil } from './test.util';

export interface RegisteredUser {
    token: string;
    userId: string;
}

export async function registerUser(): Promise<RegisteredUser> {
    const response = await testUtil.client
        .post(testUtil.endpoints.register)
        .send(testUtil.userSeed.userInput);
    return {
        token: response.body.token as string,
        userId: response.body.user.id as string,
    };
}
