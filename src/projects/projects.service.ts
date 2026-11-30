import { Injectable } from '@nestjs/common';
import { CreateProjectDto } from './dto/create-project.dto.js';
import { UpdateProjectDto } from './dto/update-project.dto.js';
import { IJwtUser } from '../decorators/current-user.decorator.js';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Project } from '../schemas/project.schema.js';

@Injectable()
export class ProjectsService {
  constructor(
    @InjectModel(Project.name) private ProjectModel: Model<Project>,
  ) {}

  async create(createProjectDto: CreateProjectDto, user_id: IJwtUser['_id']) {
    const { name, description, status } = createProjectDto;
    if (!name || !description || !status) {
      throw new Error('All fields are required');
    }
    try {
      const createdProject = new this.ProjectModel({ ...createProjectDto });
      const project = (await createdProject.save()).toJSON();
      return { project };
    } catch (error) {
      throw new Error(`Error while creating project: ${error}`);
    }
  }

  async findAll(user_id: IJwtUser['_id']) {
    try {
      const projects = await this.ProjectModel.find({ created_by: user_id });
      if (!projects) {
        throw new Error('Projects not created');
      }
      return { projects };
    } catch (error) {
      throw new Error(`Error while fetching projects: ${error}`);
    }
  }

  async findOne(id: string, user_id: IJwtUser['_id']) {
    try {
      const project = await this.ProjectModel.findOne({
        _id: id,
        created_by: user_id,
      });
      if (!project) {
        throw new Error('Project not found');
      }
      return { project };
    } catch (error) {
      throw new Error(`Error while fetching project: ${error}`);
    }
  }

  async update(
    id: string,
    updateProjectDto: UpdateProjectDto,
    user_id: IJwtUser['_id'],
  ) {
    try {
      const updatedProject = await this.ProjectModel.findOneAndUpdate(
        { _id: id, created_by: user_id },
        { ...updateProjectDto },
        { returnDocument: 'after' },
      );
      if (!updatedProject) {
        throw new Error('Project not found');
      }
      return { project: updatedProject };
    } catch (error) {
      throw new Error(`Error while updating project: ${error}`);
    }
  }

  async remove(id: string, user_id: IJwtUser['_id']) {
    try {
      const deletedProject = await this.ProjectModel.findOneAndDelete({
        _id: id,
        created_by: user_id,
      });
      if (!deletedProject) {
        throw new Error('Project not found');
      }
      return 'Project Deleted';
    } catch (error) {
      throw new Error(`Error while deleting project: ${error}`);
    }
  }
}
