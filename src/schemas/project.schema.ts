import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export enum STATUS_TYPE {
  ACTIVE = 'active',
  COMPLETED = 'completed',
}

@Schema({ timestamps: true, versionKey: false })
export class Project {
  @Prop({ type: String, required: true })
  name: string;

  @Prop({ type: String, required: true })
  description: string;

  @Prop({
    type: String,
    enum: STATUS_TYPE,
    required: true,
    default: STATUS_TYPE.ACTIVE,
  })
  status: string;

  @Prop({ type: Types.ObjectId, ref: 'User' })
  created_by: Types.ObjectId;
}

export type ProjectDocument = HydratedDocument<Project>;
export const ProjectSchema = SchemaFactory.createForClass(Project);
