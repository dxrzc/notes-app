import {
    BadRequestException,
    InternalServerErrorException,
    ValidationPipeOptions,
} from '@nestjs/common';

export const VALIDATION_PIPE_OPTIONS: ValidationPipeOptions = {
    forbidNonWhitelisted: true,
    stopAtFirstError: true,
    whitelist: true,
    transform: true, // Te recomiendo activarlo siempre para el casteo automático de DTOs
    exceptionFactory: (errors) => {
        const constraints = errors.at(0)?.constraints;
        if (constraints && Object.keys(constraints).length > 0) {
            const errorMessage = Object.values(constraints).at(0) as string;
            throw new BadRequestException(
                errorMessage.charAt(0).toUpperCase() + errorMessage.slice(1),
            );
        }
        throw new InternalServerErrorException();
    },
};
