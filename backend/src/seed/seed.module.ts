import { Module } from '@nestjs/common';
import { UserDataGenerator } from './generators/user-data.generator';
import { CategoryDataGenerator } from './generators/category-data.generator';
import { NoteDataGenerator } from './generators/note-data.generator';

@Module({
    providers: [UserDataGenerator, CategoryDataGenerator, NoteDataGenerator],
    exports: [UserDataGenerator, CategoryDataGenerator, NoteDataGenerator],
})
export class SeedModule {}
