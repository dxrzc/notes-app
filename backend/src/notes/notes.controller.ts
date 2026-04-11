import { Body, Controller, Post } from '@nestjs/common';
import { GetUser } from 'src/common/decorators/get-user.decorator';
import { NotesService } from './notes.service';
import { CreateNoteDto } from './dtos/create-note.dto';

@Controller('notes')
export class NotesController {
    constructor(private readonly notesService: NotesService) {}

    @Post()
    async createNote(@GetUser('id') userId: string, @Body() createNoteDto: CreateNoteDto) {
        return await this.notesService.createNote(userId, createNoteDto);
    }
}
