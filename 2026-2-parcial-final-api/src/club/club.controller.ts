import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Post, Query } from '@nestjs/common';
import { ClubService } from './club.service';
import { CreateClubDto } from './dto/create-club.dto';
import { AddMembersDto } from './dto/add-members.dto';
import { PaginationDto } from '../student/dto/pagination.dto';
import { Auth } from '../user/decorators/auth.decorator';
import { GetUser } from '../user/decorators/get-user.decorator';
import { ValidRoles } from '../user/enums/valid-roles.enum';
import { User } from '../user/entities/user.entity';

@Controller('club')
export class ClubController {
  constructor(private readonly clubService: ClubService) {}

  @Post()
  @Auth(ValidRoles.admin, ValidRoles.teacher)
  create(@Body() createClubDto: CreateClubDto, @GetUser() user: User) {
    return this.clubService.create(createClubDto, user);
  }

  @Get()
  findAll(@Query() paginationDto: PaginationDto) {
    return this.clubService.findAll(paginationDto);
  }

  @Get(':term')
  findOne(@Param('term') term: string) {
    return this.clubService.findOne(term);
  }

  @Post(':id/members')
  @Auth(ValidRoles.admin, ValidRoles.teacher)
  addMembers(@Param('id', ParseUUIDPipe) id: string, @Body() addMembersDto: AddMembersDto) {
    return this.clubService.addMembers(id, addMembersDto);
  }

  @Delete(':id')
  @Auth(ValidRoles.admin)
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.clubService.remove(id);
  }
}
