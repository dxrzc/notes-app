import { IsDefined, IsString, Matches, MaxLength, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { CATEGORIES_POLICY } from '../policies/categories.policy';

export class CreateCategoryDto {
    @ApiProperty({
        example: 'work',
        minLength: CATEGORIES_POLICY.NAME.MIN_LENGTH,
        maxLength: CATEGORIES_POLICY.NAME.MAX_LENGTH,
    })
    @IsDefined()
    @IsString()
    @MinLength(CATEGORIES_POLICY.NAME.MIN_LENGTH)
    @MaxLength(CATEGORIES_POLICY.NAME.MAX_LENGTH)
    @Matches(CATEGORIES_POLICY.NAME.REGEX)
    name!: string;
}
