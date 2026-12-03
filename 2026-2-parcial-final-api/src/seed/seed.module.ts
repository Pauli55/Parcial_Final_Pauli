import { Module } from '@nestjs/common';
import { SeedController } from './seed.controller';
import { SeedService } from './seed.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Program } from '../program/entities/program.entity';
import { Club } from '../club/entities/club.entity';
import { Student } from '../student/entities/student.entity';
import { User } from '../user/entities/user.entity';
import { StudentModule } from '../student/student.module';

@Module({
  controllers: [SeedController],
  providers: [SeedService],
  imports: [StudentModule, TypeOrmModule.forFeature([Program, Club, Student, User])]
})
export class SeedModule {}
