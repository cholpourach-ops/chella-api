/* eslint-disable prettier/prettier */
import { BadRequestException, Injectable } from "@nestjs/common";
import { Model, Types } from "mongoose";
import { Referral } from "../schemas/referrals.schema";
import { InjectModel } from '@nestjs/mongoose';


@Injectable()
export class ReferralService {
    constructor(
        @InjectModel(Referral.name)
        private readonly referralModel: Model<Referral>,
    ){}

    async createReferralTracing(
    referrerId: string ,
    referredUserId: string
   ){
   
    //1. Logic to prevent self referral
    if(referrerId === referredUserId){
        throw new BadRequestException("User cannot refer own selves")
    };

    //2.Logic using exists() to stop duplicating user referrals
    const referredExists = await this.referralModel.exists({
        referredUserId: referredUserId
    });

    if(referredExists){
        throw new BadRequestException("User already referred")

     }

     const referral = await this.referralModel.create({
        referrerId: new Types.ObjectId(referrerId),
        referredUserId: new Types.ObjectId(referredUserId)
     });

     return referral.save();

   }

   
}



