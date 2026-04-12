export interface IConfigs {
    readonly PORT: number;
    readonly POSTGRES_URI: string;
    readonly JWT_SECRET: string;
    readonly JWT_EXPIRATION: string;
    readonly ORIGIN: string;
}
