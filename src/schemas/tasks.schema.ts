import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export enum PRIORITY_TYPE {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
}

export enum TASK_STATUS_TYPE {
  TODO = 'todo',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
}

@Schema({ timestamps: true, versionKey: false })
export class Tasks {
  @Prop({ type: String, required: true })
  title: string;

  @Prop({ type: String, required: true })
  description: string;

  @Prop({ type: Types.ObjectId, required: true, ref: 'Project' })
  project_id: Types.ObjectId;

  @Prop({
    type: String,
    required: true,
    enum: PRIORITY_TYPE,
    default: PRIORITY_TYPE.LOW,
  })
  priority: string;

  @Prop({
    type: String,
    required: true,
    enum: TASK_STATUS_TYPE,
    default: TASK_STATUS_TYPE.TODO,
  })
  status: string;

  @Prop({ type: String, required: true })
  due_date: string;
}

export type TasksDocument = HydratedDocument<Tasks>;
export const TasksSchema = SchemaFactory.createForClass(Tasks);
