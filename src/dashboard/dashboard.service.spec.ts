import { InternalServerErrorException } from '@nestjs/common';
import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Project, STATUS_TYPE } from '../schemas/project.schema.js';
import { Tasks, TASK_STATUS_TYPE } from '../schemas/tasks.schema.js';
import { DashboardService } from './dashboard.service.js';

describe('DashboardService', () => {
  let service: DashboardService;
  let projectModel: { countDocuments: ReturnType<typeof vi.fn> };
  let tasksModel: { countDocuments: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    projectModel = { countDocuments: vi.fn() };
    tasksModel = { countDocuments: vi.fn() };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DashboardService,
        { provide: getModelToken(Project.name), useValue: projectModel },
        { provide: getModelToken(Tasks.name), useValue: tasksModel },
      ],
    }).compile();

    service = module.get<DashboardService>(DashboardService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should return aggregated project and task counts', async () => {
    projectModel.countDocuments
      .mockResolvedValueOnce(10)
      .mockResolvedValueOnce(6);
    tasksModel.countDocuments
      .mockResolvedValueOnce(25)
      .mockResolvedValueOnce(9)
      .mockResolvedValueOnce(16);

    const result = await service.getSummary();

    expect(result).toEqual({
      totalProjects: 10,
      activeProjects: 6,
      totalTasks: 25,
      pendingTasks: 9,
      completedTasks: 16,
    });

    expect(projectModel.countDocuments).toHaveBeenNthCalledWith(1);
    expect(projectModel.countDocuments).toHaveBeenNthCalledWith(2, {
      status: STATUS_TYPE.ACTIVE,
    });
    expect(tasksModel.countDocuments).toHaveBeenNthCalledWith(1);
    expect(tasksModel.countDocuments).toHaveBeenNthCalledWith(2, {
      status: {
        $in: [TASK_STATUS_TYPE.TODO, TASK_STATUS_TYPE.IN_PROGRESS],
      },
    });
    expect(tasksModel.countDocuments).toHaveBeenNthCalledWith(3, {
      status: TASK_STATUS_TYPE.COMPLETED,
    });
  });

  it('should return zero counts when collections are empty', async () => {
    projectModel.countDocuments.mockResolvedValue(0);
    tasksModel.countDocuments.mockResolvedValue(0);

    const result = await service.getSummary();

    expect(result).toEqual({
      totalProjects: 0,
      activeProjects: 0,
      totalTasks: 0,
      pendingTasks: 0,
      completedTasks: 0,
    });
  });

  it('should throw InternalServerErrorException when a count query fails', async () => {
    projectModel.countDocuments.mockRejectedValueOnce(new Error('DB failure'));
    tasksModel.countDocuments.mockResolvedValue(0);

    await expect(service.getSummary()).rejects.toThrow(
      InternalServerErrorException,
    );
  });
});
