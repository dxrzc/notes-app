import { ITestUtil } from '../interfaces/test.util.interface';

export const testUtil = {
    endpoints: {
        register: '/auth/register',
        login: '/auth/login',
        createCategory: '/categories',
    },
} as ITestUtil;
