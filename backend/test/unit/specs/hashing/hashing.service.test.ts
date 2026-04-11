import { HashingService } from 'src/hashing/hashing.service';

describe('HashingService', () => {
    const hashingService = new HashingService();

    describe('hash', () => {
        test('should return a hashed string', async () => {
            const data = 'plaintext-password';
            const hashed = await hashingService.hash(data);
            expect(hashed).toBeDefined();
            expect(typeof hashed).toBe('string');
        });

        test('should not return the original data as the hash', async () => {
            const data = 'plaintext-password';
            const hashed = await hashingService.hash(data);
            expect(hashed).not.toBe(data);
        });

        test('should return different hashes for the same input (due to salting)', async () => {
            const data = 'plaintext-password';
            const hash1 = await hashingService.hash(data);
            const hash2 = await hashingService.hash(data);
            expect(hash1).not.toBe(hash2);
        });

        test('should return different hashes for different inputs', async () => {
            const hash1 = await hashingService.hash('password1');
            const hash2 = await hashingService.hash('password2');
            expect(hash1).not.toBe(hash2);
        });
    });

    describe('compare', () => {
        test('should return true when data matches the hash', async () => {
            const data = 'plaintext-password';
            const hashed = await hashingService.hash(data);
            const result = await hashingService.compare(data, hashed);
            expect(result).toBe(true);
        });

        test('should return false when data does not match the hash', async () => {
            const data = 'plaintext-password';
            const hashed = await hashingService.hash(data);
            const result = await hashingService.compare('wrong-password', hashed);
            expect(result).toBe(false);
        });

        test('should return false when comparing empty string against a valid hash', async () => {
            const hashed = await hashingService.hash('plaintext-password');
            const result = await hashingService.compare('', hashed);
            expect(result).toBe(false);
        });

        test('should correctly verify a hash generated from an empty string', async () => {
            const data = '';
            const hashed = await hashingService.hash(data);
            const result = await hashingService.compare(data, hashed);
            expect(result).toBe(true);
        });

        test('should return false for a hash that belongs to a different input', async () => {
            const hash1 = await hashingService.hash('password1');
            const result = await hashingService.compare('password2', hash1);
            expect(result).toBe(false);
        });
    });
});
