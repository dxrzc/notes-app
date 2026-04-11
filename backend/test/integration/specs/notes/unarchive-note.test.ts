import { testUtil } from 'test/integration/utils/test.util';
import { randomUUID } from 'crypto';

describe('PATCH /notes/:id/unarchive', () => {
    describe('No token provided', () => {
        test('should return 401 and "Unauthorized" error message', async () => {
            const response = await testUtil.client.patch(
                `${testUtil.endpoints.notes}/${randomUUID()}/unarchive`,
            );
            expect(response.status).toBe(401);
            expect(response.body.message).toBe('Unauthorized');
        });
    });

    describe('Note unarchived successfully', () => {
        test('should return 200 and set isArchived to false', async () => {
            const registerResponse = await testUtil.client
                .post(testUtil.endpoints.register)
                .send(testUtil.userSeed.userInput);
            const token = registerResponse.body.token as string;
            const createResponse = await testUtil.client
                .post(testUtil.endpoints.createNote)
                .set('Authorization', `Bearer ${token}`)
                .send(testUtil.noteSeed.noteInput);
            const noteId = createResponse.body.id as string;
            // Archive first
            await testUtil.client
                .patch(`${testUtil.endpoints.notes}/${noteId}/archive`)
                .set('Authorization', `Bearer ${token}`);
            const response = await testUtil.client
                .patch(`${testUtil.endpoints.notes}/${noteId}/unarchive`)
                .set('Authorization', `Bearer ${token}`);
            expect(response.status).toBe(200);
            expect(response.body.isArchived).toBe(false);
            const noteInDb = await testUtil.noteRepository.findOne({
                where: { id: noteId },
            });
            expect(noteInDb).toBeDefined();
            expect(noteInDb!.isArchived).toBe(false);
        });
    });

    describe('Note does not exist', () => {
        test('should return 404 and "Note with id .. not found" error message', async () => {
            const registerResponse = await testUtil.client
                .post(testUtil.endpoints.register)
                .send(testUtil.userSeed.userInput);
            const token = registerResponse.body.token as string;
            const noteId = randomUUID();
            const response = await testUtil.client
                .patch(`${testUtil.endpoints.notes}/${noteId}/unarchive`)
                .set('Authorization', `Bearer ${token}`);
            expect(response.status).toBe(404);
            expect(response.body.message).toBe(`Note with id ${noteId} not found`);
        });
    });

    describe('Note belongs to a different user', () => {
        test('should return 404 and "Note with id .. not found" error message', async () => {
            const firstRegister = await testUtil.client
                .post(testUtil.endpoints.register)
                .send(testUtil.userSeed.userInput);
            const firstToken = firstRegister.body.token as string;
            const createResponse = await testUtil.client
                .post(testUtil.endpoints.createNote)
                .set('Authorization', `Bearer ${firstToken}`)
                .send(testUtil.noteSeed.noteInput);
            const noteId = createResponse.body.id as string;
            const secondRegister = await testUtil.client
                .post(testUtil.endpoints.register)
                .send(testUtil.userSeed.userInput);
            const secondToken = secondRegister.body.token as string;
            const response = await testUtil.client
                .patch(`${testUtil.endpoints.notes}/${noteId}/unarchive`)
                .set('Authorization', `Bearer ${secondToken}`);
            expect(response.status).toBe(404);
            expect(response.body.message).toBe(`Note with id ${noteId} not found`);
        });
    });

    describe('Invalid note id format', () => {
        test('should return 400 and "Validation failed (uuid is expected)" error message', async () => {
            const registerResponse = await testUtil.client
                .post(testUtil.endpoints.register)
                .send(testUtil.userSeed.userInput);
            const token = registerResponse.body.token as string;
            const response = await testUtil.client
                .patch(`${testUtil.endpoints.notes}/not-a-uuid/unarchive`)
                .set('Authorization', `Bearer ${token}`);
            expect(response.status).toBe(400);
            expect(response.body.message).toBe('Validation failed (uuid is expected)');
        });
    });
});
