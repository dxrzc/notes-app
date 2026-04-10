import { UserDataGenerator } from 'src/seed/generators/user-data.generator';
import TestAgent from 'supertest/lib/agent';

export interface ITestUtil {
    client: TestAgent;
    userSeed: UserDataGenerator;
}
