import { Injectable } from '@nestjs/common';
import { faker } from '@faker-js/faker';
import { AUTH_POLICY } from 'src/auth/policy/auth.policy';

@Injectable()
export class UserDataGenerator {
    get username(): string {
        const minLength = AUTH_POLICY.USERNAME.MIN_LENGTH;
        const maxLength = AUTH_POLICY.USERNAME.MAX_LENGTH;
        const length = faker.number.int({ min: minLength, max: maxLength });
        let username = '';
        while (username.length < length) {
            username += faker.string
                .alphanumeric(length)
                .toLowerCase()
                .replace(/[^a-z0-9_]/g, '_');
        }
        username = username.slice(0, maxLength);
        username = username.replace(/[^a-z0-9_]/g, '_');
        if (username.length < minLength) {
            username += 'user';
        }
        return username.slice(0, maxLength);
    }

    get password(): string {
        const minLength = AUTH_POLICY.PASSWORD.MIN_LENGTH;
        const maxLength = AUTH_POLICY.PASSWORD.MAX_LENGTH;
        const length = faker.number.int({ min: minLength, max: maxLength });
        return faker.string.alphanumeric(length);
    }

    get userInput(): { username: string; password: string } {
        return {
            username: this.username,
            password: this.password,
        };
    }
}
