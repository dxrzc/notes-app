import { IsDefined, IsString, Matches, MaxLength, MinLength } from 'class-validator';
import { CATEGORIES_POLICY } from '../policies/categories.policy';

export class CreateCategoryDto {
    @IsDefined()
    @IsString()
    @MinLength(CATEGORIES_POLICY.NAME.MIN_LENGTH)
    @MaxLength(CATEGORIES_POLICY.NAME.MAX_LENGTH)
    @Matches(CATEGORIES_POLICY.NAME.REGEX)
    name!: string;
}
