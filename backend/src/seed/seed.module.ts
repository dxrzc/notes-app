import { Module } from '@nestjs/common';
import { UserDataGenerator } from './generators/user-data.generator';

@Module({
    providers: [UserDataGenerator],
    exports: [UserDataGenerator],
})
export class SeedModule {}
