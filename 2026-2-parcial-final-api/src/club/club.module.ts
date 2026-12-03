import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ClubService } from './club.service';
import { ClubController } from './club.controller';
import { Club } from './entities/club.entity';
import { UserModule } from '../user/user.module';

@Module({
  controllers: [ClubController],
  imports: [TypeOrmModule.forFeature([Club]), UserModule],
  providers: [ClubService],
})
export class ClubModule {}
