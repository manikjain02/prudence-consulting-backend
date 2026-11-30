import { Transform } from 'class-transformer';
import { IsEnum, IsMongoId, IsOptional, IsString } from 'class-validator';
import { PRIORITY_TYPE, TASK_STATUS_TYPE } from '../../schemas/tasks.schema.js';

function emptyStringToUndefined({ value }: { value: unknown }): unknown {
  if (typeof value !== 'string') {
    return value;
  }
  const trimmed = value.trim();
  return trimmed === '' ? undefined : trimmed;
}

export class FilterTasksDto {
  @IsOptional()
  @Transform(emptyStringToUndefined)
  @IsMongoId()
  project_id?: string;

  @IsOptional()
  @Transform(emptyStringToUndefined)
  @IsEnum(TASK_STATUS_TYPE)
  status?: TASK_STATUS_TYPE;

  @IsOptional()
  @Transform(emptyStringToUndefined)
  @IsEnum(PRIORITY_TYPE)
  priority?: PRIORITY_TYPE;

  @IsOptional()
  @Transform(emptyStringToUndefined)
  @IsString()
  title?: string;

  @IsOptional()
  @Transform(emptyStringToUndefined)
  @IsString()
  search?: string;
}
