export const CATEGORIES_POLICY = {
    NAME: {
        MIN_LENGTH: 3,
        MAX_LENGTH: 50,
        REGEX: /^[a-z0-9_]+$/,
    },
} as const;
