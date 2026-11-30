import { Controller, Get, Inject, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../guards/auth.guard.js';
import {
  DashboardService,
  type DashboardSummary,
} from './dashboard.service.js';

@UseGuards(AuthGuard)
@Controller('dashboard')
export class DashboardController {
  constructor(
    @Inject(DashboardService)
    private readonly dashboardService: DashboardService,
  ) {}

  @Get()
  getDashboardStats(): Promise<DashboardSummary> {
    return this.dashboardService.getSummary();
  }
}
