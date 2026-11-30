import { RequestMethod } from '@nestjs/common';
import {
  GUARDS_METADATA,
  METHOD_METADATA,
  PATH_METADATA,
} from '@nestjs/common/constants.js';
import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthGuard } from '../guards/auth.guard.js';
import { Project } from '../schemas/project.schema.js';
import { Tasks } from '../schemas/tasks.schema.js';
import { DashboardController } from './dashboard.controller.js';
import { DashboardModule } from './dashboard.module.js';
import {
  DashboardService,
  type DashboardSummary,
} from './dashboard.service.js';

describe('DashboardController', () => {
  let controller: DashboardController;
  let dashboardService: { getSummary: ReturnType<typeof vi.fn> };

  const mockSummary: DashboardSummary = {
    totalProjects: 5,
    activeProjects: 3,
    totalTasks: 12,
    pendingTasks: 7,
    completedTasks: 5,
  };

  beforeEach(async () => {
    dashboardService = {
      getSummary: vi.fn().mockResolvedValue(mockSummary),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [DashboardController],
      providers: [{ provide: DashboardService, useValue: dashboardService }],
    }).compile();

    controller = module.get<DashboardController>(DashboardController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should expose GET /dashboard protected by AuthGuard', () => {
    const controllerPath: unknown = Reflect.getMetadata(
      PATH_METADATA,
      DashboardController,
    );
    const guards: unknown = Reflect.getMetadata(
      GUARDS_METADATA,
      DashboardController,
    );
    const handler = Object.getOwnPropertyDescriptor(
      DashboardController.prototype,
      'getDashboardStats',
    )?.value as object;
    const handlerPath: unknown = Reflect.getMetadata(PATH_METADATA, handler);
    const handlerMethod: unknown = Reflect.getMetadata(
      METHOD_METADATA,
      handler,
    );

    expect(controllerPath).toBe('dashboard');
    expect(guards).toContain(AuthGuard);
    expect(handlerPath).toBe('/');
    expect(handlerMethod).toBe(RequestMethod.GET);
  });

  it('should return dashboard summary from DashboardService', async () => {
    const result = await controller.getDashboardStats();
    expect(result).toEqual(mockSummary);
    expect(dashboardService.getSummary).toHaveBeenCalledTimes(1);
  });

  it('should wire DashboardModule dependencies properly', async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [DashboardModule],
    })
      .overrideProvider(getModelToken(Project.name))
      .useValue({ countDocuments: vi.fn() })
      .overrideProvider(getModelToken(Tasks.name))
      .useValue({ countDocuments: vi.fn() })
      .compile();

    const wiredController =
      moduleFixture.get<DashboardController>(DashboardController);
    const wiredService = moduleFixture.get<DashboardService>(DashboardService);

    expect(wiredController).toBeDefined();
    expect(wiredService).toBeDefined();
    await moduleFixture.close();
  });
});
