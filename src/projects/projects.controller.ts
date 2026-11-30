import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Inject,
  UseGuards,
} from '@nestjs/common';
import { ProjectsService } from './projects.service.js';
import { CreateProjectDto } from './dto/create-project.dto.js';
import { UpdateProjectDto } from './dto/update-project.dto.js';
import { AuthGuard } from '../guards/auth.guard.js';
import { CurrentUser, IJwtUser } from '../decorators/current-user.decorator.js';

@UseGuards(AuthGuard)
@Controller('projects')
export class ProjectsController {
  constructor(
    @Inject(ProjectsService) private readonly projectsService: ProjectsService,
  ) {}

  @Post()
  create(
    @CurrentUser() user_id: IJwtUser['_id'],
    @Body() createProjectDto: CreateProjectDto,
  ) {
    return this.projectsService.create(createProjectDto, user_id);
  }

  @Get()
  findAll(@CurrentUser('_id') user_id: IJwtUser['_id']) {
    return this.projectsService.findAll(user_id);
  }

  @Get(':id')
  findOne(
    @CurrentUser('_id') user_id: IJwtUser['_id'],
    @Param('id') id: string,
  ) {
    return this.projectsService.findOne(id, user_id);
  }

  @Patch(':id')
  update(
    @CurrentUser('_id') user_id: IJwtUser['_id'],
    @Param('id') id: string,
    @Body() updateProjectDto: UpdateProjectDto,
  ) {
    return this.projectsService.update(id, updateProjectDto, user_id);
  }

  @Delete(':id')
  remove(
    @CurrentUser('_id') user_id: IJwtUser['_id'],
    @Param('id') id: string,
  ) {
    return this.projectsService.remove(id, user_id);
  }
}
