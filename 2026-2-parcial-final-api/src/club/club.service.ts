import { BadRequestException, ConflictException, HttpException, Injectable, InternalServerErrorException, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, ILike, Repository } from 'typeorm';
import { isUUID } from 'class-validator';
import { Club } from './entities/club.entity';
import { CreateClubDto } from './dto/create-club.dto';
import { AddMembersDto } from './dto/add-members.dto';
import { PaginationDto } from '../student/dto/pagination.dto';
import { Student } from '../student/entities/student.entity';
import { User } from '../user/entities/user.entity';

@Injectable()
export class ClubService {

    private readonly logger = new Logger("ClubService");

    constructor(
        @InjectRepository(Club)
        private readonly clubRepository: Repository<Club>,
        private readonly datasource: DataSource
    ) {}

    async create(createClubDto: CreateClubDto, user: User) {
        try {
            const club = this.clubRepository.create({ ...createClubDto, createdBy: user });
            await this.clubRepository.save(club);
            return club;
        } catch (error) {
            this.handleException(error);
        }
    }

    findAll(paginationDto: PaginationDto) {
        const { limit, skip } = paginationDto;
        return this.clubRepository.find({ take: limit, skip, order: { name: "ASC" } });
    }

    async findOne(term: string) {
        // Escape LIKE wildcards so the name search is a case-insensitive exact match
        const where = isUUID(term)
            ? { id: term }
            : { name: ILike(term.replace(/[\\%_]/g, "\\$&")) };

        const club = await this.clubRepository.findOne({ where, relations: { members: true } });
        if (!club) throw new NotFoundException(`Club ${term} not found`);
        return club;
    }

    async addMembers(id: string, addMembersDto: AddMembersDto) {
        const queryRunner = this.datasource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();

        try {
            const club = await queryRunner.manager.findOne(Club, {
                where: { id },
                relations: { members: true }
            });
            if (!club) throw new NotFoundException(`Club with id ${id} not found`);

            const members = club.members ?? [];

            for (const email of addMembersDto.emails) {
                if (members.some(member => member.email === email)) continue;

                const student = await queryRunner.manager.findOneBy(Student, { email });
                if (!student) throw new NotFoundException(`Student with email ${email} not found`);

                members.push(student);
            }

            if (members.length > club.maxMembers)
                throw new BadRequestException(`Club ${club.name} only admits ${club.maxMembers} members`);

            // update() skips the Student @BeforeUpdate hook, which would rewrite the nickname
            for (const member of members) {
                await queryRunner.manager.update(Student, { id: member.id }, { club: { id } });
            }
            await queryRunner.commitTransaction();
        } catch (error) {
            await queryRunner.rollbackTransaction();
            this.handleException(error);
        } finally {
            await queryRunner.release();
        }

        return this.findOne(id);
    }

    async remove(id: string) {
        const club = await this.findOne(id);
        await this.clubRepository.delete({ id: club.id });
        return { id: club.id };
    }

    private handleException(error: any): never {
        if (error instanceof HttpException) throw error;

        if (error.code === '23505') throw new ConflictException(error.detail);

        this.logger.error(error);
        throw new InternalServerErrorException('Unexpected error, check server logs');
    }
}
