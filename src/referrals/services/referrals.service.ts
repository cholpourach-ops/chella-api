/* eslint-disable prettier/prettier */
import { BadRequestException, Injectable } from "@nestjs/common";
import { Model, Types } from "mongoose";
import { Referral } from "../schemas/referrals.schema";
import { InjectModel } from '@nestjs/mongoose';
import { ReferredUserResponse, ReferrerRespnse } from "../responses/referrals.response";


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

     //save
     return referral.save();

   }

   async getMyReferrer(currentUser){
    const referral = await this.referralModel
    .findOne({referredUserId: new Types.ObjectId(currentUser.id)})
    .populate('referrerId', 'username fullname createdAt')

    if(!referral){
        throw new BadRequestException("You don not have a referrer")
    }

    const referrer = referral.referrerId as any;

    console.log("Referral: found:",referral);
    console.log("Referrer: found:", referrer);

    //return interceptor
    const referrerResponse: ReferrerRespnse = {
        id: referral?._id.toString(),
        referrerUserName: referrer?.username,
        referrerFullName: referrer?.fullname,
        
    }
     return referrerResponse;   
   }

  
   async getMyReferredUsers(currentUser){
    const referrals = await this.referralModel
    .find({ referrerId: new Types.ObjectId(currentUser.id)})
    .populate('referredUserId', 'username fullname createdAt')

    if(referrals.length === 0){
        return[];
    }
    
    const referredUserResponse: ReferredUserResponse [] = referrals.map(referral=>{
        const referredUser = referral.referredUserId as any;
        console.log("Referral:", referral);
        console.log("Referred User:", referredUser);
        return{
            id: referral._id.toString(),
            referredUserId: referredUser?._id.toString(),
            referredUserUserName: referredUser?.username,
            referredUSerFullname: referredUser?.fullname,
        }
    })
     
    return referredUserResponse;

   }
   

   
}



