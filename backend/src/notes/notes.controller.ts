import {
    Body,
    Controller,
    Delete,
    HttpCode,
    Param,
    ParseUUIDPipe,
    Patch,
    Post,
} from '@nestjs/common';
import { GetUser } from 'src/common/decorators/get-user.decorator';
import { NotesService } from './notes.service';
import { CreateNoteDto } from './dtos/create-note.dto';
import { UpdateNoteDto } from './dtos/update-note.dto';

@Controller('notes')
export class NotesController {
    constructor(private readonly notesService: NotesService) {}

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
