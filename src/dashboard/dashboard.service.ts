import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Project, STATUS_TYPE } from '../schemas/project.schema.js';
import { Tasks, TASK_STATUS_TYPE } from '../schemas/tasks.schema.js';

export interface DashboardSummary {
  totalProjects: number;
  activeProjects: number;
  totalTasks: number;
  pendingTasks: number;
  completedTasks: number;
}

@Injectable()
export class DashboardService {
  constructor(
    @InjectModel(Project.name)
    private readonly projectModel: Model<Project>,
    @InjectModel(Tasks.name)
    private readonly tasksModel: Model<Tasks>,
  ) {}

  async getSummary(): Promise<DashboardSummary> {
    try {
      const [
        totalProjects,
        activeProjects,
        totalTasks,
        pendingTasks,
        completedTasks,
      ] = await Promise.all([
        this.projectModel.countDocuments(),
        this.projectModel.countDocuments({ status: STATUS_TYPE.ACTIVE }),
        this.tasksModel.countDocuments(),
        this.tasksModel.countDocuments({
          status: {
            $in: [TASK_STATUS_TYPE.TODO, TASK_STATUS_TYPE.IN_PROGRESS],
          },
        }),
        this.tasksModel.countDocuments({ status: TASK_STATUS_TYPE.COMPLETED }),
      ]);

      return {
        totalProjects,
        activeProjects,
        totalTasks,
        pendingTasks,
        completedTasks,
      };
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      throw new InternalServerErrorException(
        `Error while fetching dashboard stats: ${message}`,
      );
    }
  }
}
