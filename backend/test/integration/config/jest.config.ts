import { Config } from 'jest';

const config: Config = {
    roots: ['<rootDir>/test/integration/specs'],
    testEnvironment: 'jest-environment-node',
    rootDir: process.cwd(),
    preset: 'ts-jest',
    testTimeout: 30000,
    maxWorkers: 4,
    collectCoverage: true,
    coverageDirectory: '<rootDir>/coverage/integration',
    coverageProvider: 'v8',
};

export default config;
