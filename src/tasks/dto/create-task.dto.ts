import { Types } from 'mongoose';
import { PRIORITY_TYPE, TASK_STATUS_TYPE } from '../../schemas/tasks.schema.js';
import { IsNotEmpty, IsString } from 'class-validator';

export class CreateTaskDto {
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsNotEmpty()
  description: string;

  @IsString()
  @IsNotEmpty()
  project_id: Types.ObjectId;

  @IsString()
  @IsNotEmpty()
  priority: PRIORITY_TYPE;

  @IsString()
  @IsNotEmpty()
  status: TASK_STATUS_TYPE;

  @IsString()
  @IsNotEmpty()
  due_date: string;
}
