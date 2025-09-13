import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose from 'mongoose';
import { User } from './user.schema';

@Schema({ timestamps: true })
export class Bill {
  @Prop({ default: '', ref: User.name, required: true })
  user_id: mongoose.Types.ObjectId;

  @Prop({ required: true })
  card_number: string;

  @Prop({ default: 0 })
  bill_amount_in_dollar: number;

  @Prop({ required: true })
  due_date: Date;

  @Prop({ default: false })
  is_paid: boolean;

  @Prop()
  paid_on: Date;
}

export const BillSchema = SchemaFactory.createForClass(Bill);
export type BillDocument = Bill & Document;
