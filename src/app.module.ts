import { Module } from '@nestjs/common';
import { UsersModule } from './users/users.module.js';
import { MongooseModule } from '@nestjs/mongoose';
import { ProjectsModule } from './projects/projects.module.js';
import { TasksModule } from './tasks/tasks.module.js';
import { DashboardModule } from './dashboard/dashboard.module.js';

@Module({
  imports: [
    MongooseModule.forRoot(
      'mongodb://127.0.0.1:27017/prudence-consulting-task',
    ),
    UsersModule,
    ProjectsModule,
    TasksModule,
    DashboardModule,
  ],
})
export class AppModule {}
