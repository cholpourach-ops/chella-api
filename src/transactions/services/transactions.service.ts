import { BadRequestException, Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Transactions } from "../schemas/transactions.schema";
import { Model, Types } from "mongoose";
import { TransferDto } from "../dtos/transactions.dto";
import { User } from "src/users/schemas/users.schema";
import { TransactionsResponse } from "../responses/transactions.response";

@Injectable()
export class TransactionsService {
    constructor(
       @InjectModel(Transactions.name) 
       private readonly transactionModel: Model<Transactions>,

      @InjectModel(User.name)
        private readonly userModel: Model<User>
    ) {}

   async transfer(currentUser: any, transferDto: TransferDto){
     //1.check if receiver exists
     const existingReciever = await this.userModel.findOne({
        username: transferDto.receiverUserName.toLowerCase()
     });
     console.log("Existing Receiver:", existingReciever);

     if(!existingReciever){
        throw new BadRequestException("Receiver does not exist")

     }

     //2.check if sender exists
      const existingSender = await this.userModel.findById(currentUser.id);
     console.log("Existing Sender:", existingSender);

     if(!existingSender){
           throw new BadRequestException("Sender does not exist")
        }

     //3.check self transfer
     if(existingSender._id.toString() === existingReciever._id.toString()){
        throw new BadRequestException("You cannot transfer to yourself")
     }


     //4.check if sender has sufficient balance
     if(existingSender.totalEarned < transferDto.amount){
        throw new BadRequestException("You have insufficient balance")

     }

     //5.deduct amount from sender
    const senderNewBalance = existingSender.totalEarned -= transferDto.amount;
    await existingSender.save();

     //6.add amount to receiver
     const receiverNewBalance = existingReciever.totalEarned += transferDto.amount;
     await existingReciever.save();

     //7.create transaction instance
     const newTransaction = new this.transactionModel({
       senderId: existingSender._id,
       receiverId: existingReciever._id,
       amount: transferDto.amount, 
       status: "COMPLETED"
     });

     //8.save transaction
      const savedTransaction = await newTransaction.save();

     //9.return using our interceptor
     const response: TransactionsResponse=  {
        id: savedTransaction._id.toString(),
        senderFullName: existingSender.fullname,
         senderUsername: existingSender.username,
        receiverFullName: existingReciever.fullname,
         receiverUsername: existingReciever.username,
        amount: savedTransaction.amount,
        status: savedTransaction.status,
        currency: savedTransaction.currency,
        createdAt: savedTransaction.createdAt
     }
        return response;
    
   }

   async getTransactions(currentUser){
      const transactions = await this.transactionModel.find({
        $or: [
            { senderId: new Types.ObjectId(currentUser.id) },
            { receiverId:  new Types.ObjectId(currentUser.id) }
        ]
      })
      .populate('senderId', 'fullname username')
      .populate('receiverId', 'fullname username')
      .sort({ createdAt: -1 });

      if (transactions.length === 0){
         return [];
      }

       //map to response
   const transactionsResponse: TransactionsResponse [] = transactions.map(transaction => {
      const senderUser = transaction.senderId as any;
      const receiverUser = transaction.receiverId as any;

      return {
        id: transaction._id.toString(),
        senderFullName:senderUser.fullname,
         senderUsername: senderUser.username,
        receiverFullName: receiverUser.fullname,
         receiverUsername: receiverUser.username,
        amount: transaction.amount,
        status: transaction.status,
        currency: transaction.currency,
        createdAt: transaction.createdAt
      }  
   });

   return transactionsResponse;
 }

}