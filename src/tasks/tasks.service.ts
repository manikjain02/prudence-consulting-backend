import { Injectable } from '@nestjs/common';
import { CreateTaskDto } from './dto/create-task.dto.js';
import { UpdateTaskDto } from './dto/update-task.dto.js';
import { FilterTasksDto } from './dto/filter-tasks.dto.js';
import { InjectModel } from '@nestjs/mongoose';
import { Tasks } from '../schemas/tasks.schema.js';
import { Model, QueryFilter } from 'mongoose';

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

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

  /** Fetches tasks with optional project, status, priority, and title filters. */
  async findAll(query: FilterTasksDto = {}) {
    const { project_id, status, priority, title, search } = query;
    const filter: QueryFilter<Tasks> = {};

    if (project_id) {
      filter.project_id = project_id;
    }
    if (status) {
      filter.status = status;
    }
    if (priority) {
      filter.priority = priority;
    }

    const titleTerms = Array.from(
      new Set(
        [title, search]
          .map((term) => term?.trim())
          .filter((term): term is string => Boolean(term)),
      ),
    );
    if (titleTerms.length === 1) {
      filter.title = {
        $regex: escapeRegex(titleTerms[0]),
        $options: 'i',
      };
    } else if (titleTerms.length > 1) {
      filter.$and = titleTerms.map((term) => ({
        title: {
          $regex: escapeRegex(term),
          $options: 'i',
        },
      }));
    }

    try {
      const tasks = await this.TasksModel.find(filter);
      return { tasks };
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      throw new Error(`Error while fetching tasks: ${message}`);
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
