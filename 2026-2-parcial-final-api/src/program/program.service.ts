import { ConflictException, HttpException, Injectable, InternalServerErrorException, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { Program } from './entities/program.entity';
import { CreateProgramDto } from './dto/create-program.dto';
import { AssignStudentsDto } from './dto/assign-students.dto';
import { BulkCreateProgramDto } from './dto/bulk-create-program.dto';
import { PaginationDto } from '../student/dto/pagination.dto';
import { Student } from '../student/entities/student.entity';
import { User } from '../user/entities/user.entity';

@Injectable()
export class ProgramService {

    private readonly logger = new Logger("ProgramService");

    constructor(
        @InjectRepository(Program)
        private readonly programRepository: Repository<Program>,
        private readonly datasource: DataSource
    ){}

    async create(createProgramDto: CreateProgramDto, user: User){
        try{
            const program = this.programRepository.create({
                ...createProgramDto,
                createdBy: user
            });
            await this.programRepository.save(program);
            return program;
        }catch(error){
            this.handleException(error);
        }
    }

    findAll(paginationDto: PaginationDto){
        const { limit, skip } = paginationDto;
        return this.programRepository.find({
            take: limit,
            skip: skip
        });
    }

    async findOne(id: string){
        const program = await this.programRepository.findOne({
            where: { id },
            relations: { students: true }
        });

        if(!program) throw new NotFoundException(`Program with id ${id} not found`);

        return program;
    }

    async bulkCreate(bulkCreateProgramDto: BulkCreateProgramDto, user: User){
        const queryRunner = this.datasource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();

        try{
            const programs = bulkCreateProgramDto.programs.map(program =>
                queryRunner.manager.create(Program, { ...program, createdBy: user })
            );
            await queryRunner.manager.save(programs);
            await queryRunner.commitTransaction();
            return programs;
        }catch(error){
            await queryRunner.rollbackTransaction();
            this.handleException(error);
        }finally{
            await queryRunner.release();
        }
    }

    async assignStudents(id: string, assignStudentsDto: AssignStudentsDto){
        const queryRunner = this.datasource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();

        try{
            // 1. Traer el programa con los estudiantes que tiene hoy
            const program = await queryRunner.manager.findOne(Program, {
                where: { id },
                relations: { students: true }
            });
            if(!program) throw new NotFoundException(`Program with id ${id} not found`);

            const currentStudents = program.students ?? [];

            // 2. Combinar: conservar los actuales y agregar solo los nuevos
            for(const studentId of assignStudentsDto.studentIds){
                const alreadyAssigned = currentStudents.some(student => student.id === studentId);
                if(alreadyAssigned) continue;

                const student = await queryRunner.manager.findOneBy(Student, { id: studentId });
                if(!student) throw new NotFoundException(`Student with id ${studentId} not found`);

                currentStudents.push(student);
            }

            // 3. Guardar la lista completa: ningún estudiante anterior queda sin programa
            program.students = currentStudents;
            await queryRunner.manager.save(program);
            await queryRunner.commitTransaction();
        }catch(error){
            await queryRunner.rollbackTransaction();
            this.handleException(error);
        }finally{
            await queryRunner.release();
        }

        return this.findOne(id);
    }

    private handleException(error: any): never{
        if(error instanceof HttpException) throw error;

        if(error.code === '23505')
            throw new ConflictException(error.detail);

        this.logger.error(error);
        throw new InternalServerErrorException('Unexpected error, check server logs');
    }
}
