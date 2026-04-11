import { DatabaseError } from 'pg';
import { QueryFailedError } from 'typeorm';

export function isDuplicatedKeyError(error: unknown): error is QueryFailedError<DatabaseError> {
    if (!(error instanceof QueryFailedError)) return false;
    const driverError = error.driverError as { code?: string };
    return driverError?.code === '23505';
}

export function getDuplicateErrorDetail(error: QueryFailedError<DatabaseError>): string {
    const detail = error.driverError?.detail || '';
    // "Key (created_by, name)=(...)" -> last field -> "name"
    const fieldMatch = detail.match(/\((.*?)\)/);
    const fields = fieldMatch ? fieldMatch[1].split(',') : ['resource'];
    const field = fields[fields.length - 1].trim();
    return `${field.charAt(0).toUpperCase() + field.slice(1)} already exists`;
}
