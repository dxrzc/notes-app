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
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { NOTES_POLICY } from '../policies/notes.policy';

export class CreateNoteDto {
    @ApiProperty({
        example: 'Project kickoff notes',
        minLength: NOTES_POLICY.TITLE.MIN_LENGTH,
        maxLength: NOTES_POLICY.TITLE.MAX_LENGTH,
    })
    @IsString()
    @IsDefined()
    @MaxLength(NOTES_POLICY.TITLE.MAX_LENGTH)
    @MinLength(NOTES_POLICY.TITLE.MIN_LENGTH)
    title!: string;

    @ApiProperty({
        example: 'Discuss milestones, scope, and timeline.',
        maxLength: NOTES_POLICY.CONTENT.MAX_LENGTH,
    })
    @IsString()
    @IsDefined()
    @MaxLength(NOTES_POLICY.CONTENT.MAX_LENGTH)
    content!: string;

    @ApiPropertyOptional({
        type: [String],
        format: 'uuid',
        maxItems: NOTES_POLICY.CATEGORY_IDS.MAX_SIZE,
        example: ['a1b2c3d4-e5f6-7890-abcd-ef1234567890'],
    })
    @IsArray()
    @IsUUID('4', { each: true })
    @ArrayUnique()
    @ArrayMaxSize(NOTES_POLICY.CATEGORY_IDS.MAX_SIZE)
    @IsOptional()
    categoryIds?: string[];
}
