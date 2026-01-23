import { Prop, SchemaFactory, Schema} from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class User extends Document {
    @Prop()
    fullname: string;

    @Prop()
    username: string;

    @Prop()
    password: string;

    @Prop()
    referredBy: string;

    @Prop()
    referralCode: string;

    @Prop()
    amount: number;

    @Prop()
    totalEarned: number;

    @Prop()
    totalReferred: number;
}

export const UserSchema = SchemaFactory.createForClass(User);