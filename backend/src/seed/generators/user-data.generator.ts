import { Injectable } from '@nestjs/common';
import { faker } from '@faker-js/faker';
import { AUTH_POLICY } from 'src/auth/policy/auth.policy';

@Injectable()
export class UserDataGenerator {
    get username(): string {
        const { MIN_LENGTH, MAX_LENGTH, REGEX } = AUTH_POLICY.USERNAME;
        let username = '';
        do {
            username = faker.string
                .alphanumeric(faker.number.int({ min: MIN_LENGTH, max: MAX_LENGTH }))
                .toLowerCase()
                .replace(/[^a-z0-9_]/g, '_');
        } while (
            !REGEX.test(username) ||
            username.length < MIN_LENGTH ||
            username.length > MAX_LENGTH
        );
        return username;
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
