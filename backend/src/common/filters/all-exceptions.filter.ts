import { Catch, ArgumentsHost, ConflictException } from '@nestjs/common';
import { BaseExceptionFilter } from '@nestjs/core';
import { getDuplicateErrorDetail, isDuplicatedKeyError } from '../utils/db/db-errors.util';

@Catch()
export class AllExceptionsFilter extends BaseExceptionFilter {
    catch(exception: unknown, host: ArgumentsHost) {
        if (isDuplicatedKeyError(exception))
            exception = new ConflictException(getDuplicateErrorDetail(exception));
        super.catch(exception, host);
    }
}
