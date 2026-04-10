import { Config } from 'jest';

const config: Config = {
    roots: ['<rootDir>/test/unit/specs'],
    testEnvironment: 'jest-environment-node',
    rootDir: process.cwd(),
    preset: 'ts-jest',
    testTimeout: 20000,
    maxWorkers: 4,
    collectCoverage: true,
    coverageDirectory: '<rootDir>/coverage/unit',
    coverageProvider: 'v8',
    moduleNameMapper: { '^src/(.*)$': '<rootDir>/src/$1', '^test/(.*)$': '<rootDir>/test/$1' },
};

export default config;
