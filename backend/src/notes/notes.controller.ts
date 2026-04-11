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
import { GetUser } from 'src/common/decorators/get-user.decorator';
import { NotesService } from './notes.service';
import { CreateNoteDto } from './dtos/create-note.dto';
import { UpdateNoteDto } from './dtos/update-note.dto';
import { FilterNotesDto } from './dtos/filter-notes.dto';

@Controller('notes')
export class NotesController {
    constructor(private readonly notesService: NotesService) {}

    @Get()
    async findNotes(@GetUser('id') userId: string, @Query() filterNotesDto: FilterNotesDto) {
        return await this.notesService.findNotes(userId, filterNotesDto);
    }

    @Post()
    async createNote(@GetUser('id') userId: string, @Body() createNoteDto: CreateNoteDto) {
        return await this.notesService.createNote(userId, createNoteDto);
    }

    @Delete(':id')
    @HttpCode(204)
    async deleteNote(@GetUser('id') userId: string, @Param('id', ParseUUIDPipe) noteId: string) {
        await this.notesService.deleteNote(userId, noteId);
    }

    @Patch(':id')
    async updateNote(
        @GetUser('id') userId: string,
        @Param('id', ParseUUIDPipe) noteId: string,
        @Body() updateNoteDto: UpdateNoteDto,
    ) {
        return await this.notesService.updateNote(userId, noteId, updateNoteDto);
    }
}
