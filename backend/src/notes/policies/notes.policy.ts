export const NOTES_POLICY = {
    content: {
        MAX_LENGTH: 2000,
    },
    title: {
        MIN_LENGTH: 3,
        MAX_LENGTH: 50,
    },
} as const;
