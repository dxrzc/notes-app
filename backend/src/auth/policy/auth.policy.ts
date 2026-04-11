export const AUTH_POLICY = {
    PASSWORD: {
        MAX_LENGTH: 128,
        MIN_LENGTH: 8,
    },
    USERNAME: {
        MAX_LENGTH: 16,
        REGEX: /^[a-z0-9_]+$/,
        MIN_LENGTH: 5,
    },
} as const;
