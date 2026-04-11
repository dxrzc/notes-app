import { Config } from 'jest';

const config: Config = {
    roots: ['<rootDir>/test/integration/specs'],
    testEnvironment: 'jest-environment-node',
    rootDir: process.cwd(),
    preset: 'ts-jest',
    testTimeout: 30000,
    maxWorkers: 1,
    collectCoverage: true,
    coverageDirectory: '<rootDir>/coverage/integration',
    coverageProvider: 'v8',
    globalSetup: '<rootDir>/test/integration/setup/global/setup.ts',
    globalTeardown: '<rootDir>/test/integration/setup/global/teardown.ts',
    setupFilesAfterEnv: [
        '<rootDir>/test/integration/setup/after-env/env-setup.ts',
        '<rootDir>/test/integration/setup/after-env/setup.ts',
    ],
    moduleNameMapper: { '^src/(.*)$': '<rootDir>/src/$1', '^test/(.*)$': '<rootDir>/test/$1' },
};

export default config;
