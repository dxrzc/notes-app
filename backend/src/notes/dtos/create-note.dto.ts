import {
    ArrayMaxSize,
    ArrayUnique,
    IsArray,
    IsDefined,
    IsOptional,
    IsString,
    IsUUID,
    MaxLength,
    MinLength,
} from 'class-validator';
import { NOTES_POLICY } from '../policies/notes.policy';

export class CreateNoteDto {
    @IsString()
    @IsDefined()
    @MaxLength(NOTES_POLICY.TITLE.MAX_LENGTH)
    @MinLength(NOTES_POLICY.TITLE.MIN_LENGTH)
    title!: string;

    @IsString()
    @IsDefined()
    @MaxLength(NOTES_POLICY.CONTENT.MAX_LENGTH)
    content!: string;

    @IsArray()
    @IsUUID('4', { each: true })
    @ArrayUnique()
    @ArrayMaxSize(NOTES_POLICY.CATEGORY_IDS.MAX_SIZE)
    @IsOptional()
    categoryIds?: string[];
}
