import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose from 'mongoose';
import { User } from './user.schema';
import { Bill } from './bill.schema';

@Schema({ timestamps: true })
export class Reward {
  @Prop({ default: '', ref: User.name, required: true })
  user_id: mongoose.Types.ObjectId;

  @Prop({ required: true })
  value_in_dollar: number;

  @Prop({ enum: ['amazon', 'flipkart'], default: 'amazon' })
  type: string;

  @Prop({ required: true })
  promo_code: string;

  @Prop({ default: 'active', enum: ['active', 'redeemed', 'expired'] })
  status: string;

  @Prop({ ref: Bill.name, required: true })
  bill_id: mongoose.Types.ObjectId;

  @Prop({
    default: () => new Date(new Date().setMonth(new Date().getMonth() + 1)),
  })
  expired_at: Date;
}

export const RewardSchema = SchemaFactory.createForClass(Reward);
export type RewardDocument = Reward & Document;
