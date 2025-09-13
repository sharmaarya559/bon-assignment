import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

@Schema({ timestamps: true })
export class User {
  @Prop({ default: '', required: true })
  full_name: string;

  @Prop({ default: '', unique: true, required: true })
  email: string;

  @Prop({ unique: true, required: true })
  phone_number: string;
}

export const UserSchema = SchemaFactory.createForClass(User);
export type UserDocument = User & Document;
