import { Injectable } from '@nestjs/common';
import { Repository } from 'typeorm';
import { CategoryEntity } from './entities/category.entity';
import { CreateCategoryDto } from './dtos/create-category.dto';
import { InjectRepository } from '@nestjs/typeorm';

@Injectable()
export class CategoriesService {
    constructor(
        @InjectRepository(CategoryEntity)
        private readonly categoriesRepository: Repository<CategoryEntity>,
    ) {}

    createCategory(userId: string, createCategoryDto: CreateCategoryDto): Promise<CategoryEntity> {
        const category = this.categoriesRepository.create({
            ...createCategoryDto,
            createdBy: userId,
        });
        return this.categoriesRepository.save(category);
    }
}
