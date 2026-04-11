export const NOTES_POLICY = {
    CATEGORY_IDS: {
        MAX_SIZE: 5,
    },
    CONTENT: {
        MAX_LENGTH: 2000,
    },
    TITLE: {
        MIN_LENGTH: 3,
        MAX_LENGTH: 50,
    },
} as const;
