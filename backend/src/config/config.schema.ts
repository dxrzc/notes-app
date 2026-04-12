import * as Joi from 'joi';
import { IConfigs } from './interfaces/config.interface';

export const configSchema = Joi.object<IConfigs, true>({
    PORT: Joi.number().integer().min(1).max(65535).required(),
    POSTGRES_URI: Joi.string().uri().required(),
    JWT_SECRET: Joi.string().required(),
    JWT_EXPIRATION: Joi.string().required(),
    ORIGIN: Joi.string().uri().required(),
});
