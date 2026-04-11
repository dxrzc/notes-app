import { Injectable } from '@nestjs/common';
import { faker } from '@faker-js/faker';
import { CATEGORIES_POLICY } from 'src/categories/policies/categories.policy';

@Injectable()
export class CategoryDataGenerator {
    get name(): string {
        const { MIN_LENGTH, MAX_LENGTH, REGEX } = CATEGORIES_POLICY.NAME;
        let name = '';
        do {
            name = faker.string
                .alphanumeric(faker.number.int({ min: MIN_LENGTH, max: MAX_LENGTH }))
                .toLowerCase()
                .replace(/[^a-z0-9_]/g, '_');
        } while (!REGEX.test(name) || name.length < MIN_LENGTH || name.length > MAX_LENGTH);
        return name;
    }

    get categoryInput(): { name: string } {
        return {
            name: this.name,
        };
    }
}
