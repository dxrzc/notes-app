import { Module } from '@nestjs/common';
import { UserDataGenerator } from './generators/user-data.generator';
import { CategoryDataGenerator } from './generators/category-data.generator';

@Module({
    providers: [UserDataGenerator, CategoryDataGenerator],
    exports: [UserDataGenerator, CategoryDataGenerator],
})
export class SeedModule {}
