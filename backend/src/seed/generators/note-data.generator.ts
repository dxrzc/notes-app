import { Injectable } from '@nestjs/common';
import { faker } from '@faker-js/faker';
import { NOTES_POLICY } from 'src/notes/policies/notes.policy';

@Injectable()
export class NoteDataGenerator {
    get title(): string {
        const { MIN_LENGTH, MAX_LENGTH } = NOTES_POLICY.TITLE;
        return faker.string.alphanumeric(faker.number.int({ min: MIN_LENGTH, max: MAX_LENGTH }));
    }

    get content(): string {
        return faker.string.alphanumeric(
            faker.number.int({ min: 1, max: NOTES_POLICY.CONTENT.MAX_LENGTH }),
        );
    }

    get noteInput(): { title: string; content: string } {
        return {
            title: this.title,
            content: this.content,
        };
    }
}
