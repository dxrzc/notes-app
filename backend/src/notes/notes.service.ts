import { Injectable, NotFoundException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { NoteEntity } from './entities/note.entity';
import { CreateNoteDto } from './dtos/create-note.dto';
import { UpdateNoteDto } from './dtos/update-note.dto';
import { FilterNotesDto } from './dtos/filter-notes.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { CategoriesService } from 'src/categories/categories.service';

@Injectable()
export class NotesService {
    constructor(
        @InjectRepository(NoteEntity)
        private readonly notesRepository: Repository<NoteEntity>,
        private readonly categoriesService: CategoriesService,
    ) {}

    async createNote(userId: string, createNoteDto: CreateNoteDto): Promise<NoteEntity> {
        const { categoryIds, ...noteData } = createNoteDto;
        const note = this.notesRepository.create({ ...noteData, createdBy: userId });
        if (categoryIds && categoryIds.length > 0) {
            const userCategories = await this.categoriesService.confirmUserCategories(
                userId,
                categoryIds,
            );
            // one or more categoryIds do not belong to the user, or do not exist at all
            if (userCategories.length !== categoryIds.length) {
                const foundIds = new Set(userCategories.map((cat) => cat.id));
                const notFoundId = categoryIds.find((id) => !foundIds.has(id));
                throw new NotFoundException(`Category with id ${notFoundId} not found`);
            }
            note.categories = userCategories;
        }
        return await this.notesRepository.save(note);
    }

    async getIdsOfMatchedNotes(userId: string, filterNotesDto: FilterNotesDto): Promise<string[]> {
        const idQuery = this.notesRepository
            .createQueryBuilder('note')
            .select('note.id')
            .where('note.createdBy = :userId', { userId });
        // archived/unarchived filtering
        if (filterNotesDto.isArchived !== undefined) {
            idQuery.andWhere('note.isArchived = :isArchived', {
                isArchived: filterNotesDto.isArchived,
            });
        }
        // category filtering
        if (filterNotesDto.categoryId) {
            idQuery
                .innerJoin('note.categories', 'categoryFilter')
                .andWhere('categoryFilter.id = :categoryId', {
                    categoryId: filterNotesDto.categoryId,
                });
        }
        const matchedNotes = await idQuery.getMany();
        if (matchedNotes.length === 0) return [];
        const noteIds = matchedNotes.map((n) => n.id);
        return noteIds;
    }

    async findNotes(userId: string, filterNotesDto: FilterNotesDto): Promise<NoteEntity[]> {
        const noteIds = await this.getIdsOfMatchedNotes(userId, filterNotesDto);
        return await this.notesRepository
            .createQueryBuilder('note')
            .leftJoinAndSelect('note.categories', 'category')
            .whereInIds(noteIds)
            .orderBy('note.createdAt', 'DESC')
            .getMany();
    }

    async deleteNote(userId: string, noteId: string): Promise<void> {
        const note = await this.findUserNoteOrThrow(userId, noteId);
        await this.notesRepository.remove(note);
    }

    async updateNote(
        userId: string,
        noteId: string,
        updateNoteDto: UpdateNoteDto,
    ): Promise<NoteEntity> {
        const note = await this.findUserNoteOrThrow(userId, noteId);
        const { categoryIds, ...updateData } = updateNoteDto;
        Object.assign(note, updateData);
        if (categoryIds !== undefined) {
            if (categoryIds.length > 0) {
                const userCategories = await this.categoriesService.confirmUserCategories(
                    userId,
                    categoryIds,
                );
                if (userCategories.length !== categoryIds.length) {
                    const foundIds = new Set(userCategories.map((cat) => cat.id));
                    const notFoundId = categoryIds.find((id) => !foundIds.has(id));
                    throw new NotFoundException(`Category with id ${notFoundId} not found`);
                }
                note.categories = userCategories;
            } else {
                note.categories = [];
            }
        }
        return await this.notesRepository.save(note);
    }

    private async findUserNoteOrThrow(userId: string, noteId: string): Promise<NoteEntity> {
        const note = await this.notesRepository.findOne({
            where: { id: noteId, createdBy: userId },
            relations: ['categories'],
        });
        if (!note) throw new NotFoundException(`Note with id ${noteId} not found`);
        return note;
    }
}
