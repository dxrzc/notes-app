import { DatabaseError } from 'pg';
import { QueryFailedError } from 'typeorm';

export function isDuplicatedKeyError(error: unknown): error is QueryFailedError<DatabaseError> {
    if (!(error instanceof QueryFailedError)) return false;
    const driverError = error.driverError as { code?: string };
    return driverError?.code === '23505';
}

export function getDuplicateErrorDetail(error: QueryFailedError<DatabaseError>): string {
    const detail = error.driverError?.detail || '';
    // "Key (username)=(...)" -> "username"
    const fieldMatch = detail.match(/\((.*?)\)/);
    const field = fieldMatch ? fieldMatch[1] : 'resource';
    return `${field} already exists`;
}
