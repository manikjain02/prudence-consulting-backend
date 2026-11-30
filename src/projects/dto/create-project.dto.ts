import { IsNotEmpty, IsString } from 'class-validator';
import { STATUS_TYPE } from '../../schemas/project.schema.js';

export class CreateProjectDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  description: string;

  @IsString()
  @IsNotEmpty()
  status: STATUS_TYPE;
}
