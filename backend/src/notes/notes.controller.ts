import { Controller, Post } from '@nestjs/common';
import { GetUser } from 'src/common/decorators/get-user.decorator';

@Controller('notes')
export class NotesController {
    @Post()
    createNote(@GetUser('id') userId: string) {
        return userId;
    }
}
