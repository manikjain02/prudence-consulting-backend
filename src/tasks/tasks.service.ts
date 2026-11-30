import { Injectable } from '@nestjs/common';
import { CreateTaskDto } from './dto/create-task.dto.js';
import { UpdateTaskDto } from './dto/update-task.dto.js';
import { InjectModel } from '@nestjs/mongoose';
import { Tasks } from '../schemas/tasks.schema.js';
import { Model } from 'mongoose';

@Injectable()
export class TasksService {
  constructor(@InjectModel(Tasks.name) private TasksModel: Model<Tasks>) {}

  async create(createTaskDto: CreateTaskDto) {
    const { title, description, priority, status, project_id, due_date } =
      createTaskDto;
    if (
      !title ||
      !description ||
      !priority ||
      !status ||
      !project_id ||
      !due_date
    ) {
      throw new Error('All fields are required');
    }
    try {
      const createdTask = new this.TasksModel({ ...createTaskDto });
      const task = (await createdTask.save()).toJSON();
      return { task };
    } catch (error) {
      throw new Error(`Error while creating task: ${error}`);
    }
  }

  async findAll(project_id: string) {
    if (!project_id) {
      throw new Error('Project id is required');
    }
    try {
      const tasks = await this.TasksModel.find({ project_id });
      return { tasks };
    } catch (error) {
      throw new Error(`Error while fetching tasks: ${error}`);
    }
  }

  async findOne(id: string, project_id: string) {
    try {
      const task = await this.TasksModel.findOne({ _id: id, project_id });
      if (!task) {
        throw new Error('Task not found');
      }
      return { task };
    } catch (error) {
      throw new Error(`Error while fetching task: ${error}`);
    }
  }

  async update(id: string, updateTaskDto: UpdateTaskDto) {
    try {
      const updatedTask = await this.TasksModel.findOneAndUpdate(
        { _id: id },
        { ...updateTaskDto },
        { returnDocument: 'after' },
      );
      if (!updatedTask) {
        throw new Error('Task not found');
      }
      return { task: updatedTask };
    } catch (error) {
      throw new Error(`Error while updating task: ${error}`);
    }
  }

  async remove(id: string) {
    try {
      const deletedTask = await this.TasksModel.findOneAndDelete({
        _id: id,
      });
      if (!deletedTask) {
        throw new Error('Task not found');
      }
      return 'Task deleted';
    } catch (error) {
      throw new Error(`Error while deleting task: ${error}`);
    }
  }
}
