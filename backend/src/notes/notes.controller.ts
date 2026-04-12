import {
    Body,
    Controller,
    Delete,
    Get,
    HttpCode,
    Param,
    ParseUUIDPipe,
    Patch,
    Post,
    Query,
} from '@nestjs/common';
import {
    ApiBearerAuth,
    ApiCreatedResponse,
    ApiNoContentResponse,
    ApiNotFoundResponse,
    ApiOkResponse,
    ApiTags,
    ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { GetUser } from 'src/common/decorators/get-user.decorator';
import { NotesService } from './notes.service';
import { CreateNoteDto } from './dtos/create-note.dto';
import { UpdateNoteDto } from './dtos/update-note.dto';
import { FilterNotesDto } from './dtos/filter-notes.dto';
import { NoteEntity } from './entities/note.entity';

@ApiTags('Notes')
@ApiBearerAuth()
@ApiUnauthorizedResponse({ description: 'Unauthorized' })
@Controller('notes')
export class NotesController {
    constructor(private readonly notesService: NotesService) {}

    @Get()
    @ApiOkResponse({ type: [NoteEntity], description: 'List of notes' })
    async findNotes(@GetUser('id') userId: string, @Query() filterNotesDto: FilterNotesDto) {
        return await this.notesService.findNotes(userId, filterNotesDto);
    }

    @Post()
    @ApiCreatedResponse({ type: NoteEntity, description: 'Note created successfully' })
    async createNote(@GetUser('id') userId: string, @Body() createNoteDto: CreateNoteDto) {
        return await this.notesService.createNote(userId, createNoteDto);
    }

    @Delete(':id')
    @HttpCode(204)
    @ApiNoContentResponse({ description: 'Note deleted successfully' })
    @ApiNotFoundResponse({ description: 'Note not found' })
    async deleteNote(@GetUser('id') userId: string, @Param('id', ParseUUIDPipe) noteId: string) {
        await this.notesService.deleteNote(userId, noteId);
    }

    @Patch(':id')
    @ApiOkResponse({ type: NoteEntity, description: 'Note updated successfully' })
    @ApiNotFoundResponse({ description: 'Note not found' })
    async updateNote(
        @GetUser('id') userId: string,
        @Param('id', ParseUUIDPipe) noteId: string,
        @Body() updateNoteDto: UpdateNoteDto,
    ) {
        return await this.notesService.updateNote(userId, noteId, updateNoteDto);
    }
}
