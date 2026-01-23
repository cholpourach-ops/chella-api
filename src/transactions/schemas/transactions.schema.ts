import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Document, Types } from "mongoose";
import { User } from "src/users/schemas/users.schema";

@Schema({timestamps: true})
 export class Transactions extends Document {
    @Prop({type: Types.ObjectId, ref: User.name, required: true})
    senderId: Types.ObjectId;

    @Prop({type: Types.ObjectId, ref: User.name, required: true})
    receiverId: Types.ObjectId;

    @Prop()
    amount: number;

    @Prop()
    status: string;

    @Prop({
        enum: ['ETB', 'USD', 'EUR'],
        default: 'ETB'})
    currency: string;

    @Prop()
    createdAt: Date;
 }

 export const TransactionSchema = SchemaFactory.createForClass(Transactions);