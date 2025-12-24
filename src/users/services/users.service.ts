/* eslint-disable prettier/prettier */
import { BadRequestException, Injectable } from "@nestjs/common";
import { CreateUserDto, updateUserDto, UserLoginDto } from "../dtos/users.dto";
import { User } from "../schemas/users.schema";
import { Model } from "mongoose";
import { InjectModel } from "@nestjs/mongoose";
import { CommonUtils } from "src/commons/utils";
import { UserResponse } from "../responses/users.response";
import * as bcrypt from 'bcrypt';
import { ReferralService } from "src/referrals/services/referrals.service";

@Injectable()
export class UserService{
   constructor(
      @InjectModel(User.name) private readonly userModel: Model<User>,

      private readonly referralService: ReferralService
   ){}

async registerUser(createUserDto: CreateUserDto){
    console.log( "coming request body:", createUserDto );



        //1.Check if user already exists
    const existingName = await this.userModel.findOne({
        username: createUserDto.userName.toLowerCase()
    });
    console.log("Existing Name:", existingName);


    if(existingName){
        throw new BadRequestException("username already exists")

    }
    

    let referringUser = null as any;

    if (createUserDto.referredBy) {
            referringUser = await this.userModel.findOne({ referralCode: createUserDto.referredBy});

            if (!referringUser) {
                throw new BadRequestException('Invalid referral code.');
            }
        }


     
    //2.hash password
    const hashedPassword = await bcrypt.hash(createUserDto.password, 10);
    

     
    //3.generate referral
    const referralCode = CommonUtils.generateReferralCode();

    
    //prepare an instance to save user on db
    const newUser = new this.userModel({
        fullName: createUserDto.fullName,
        username: createUserDto.userName,
        password: hashedPassword,
        referralCode: referralCode,
        referredBy: createUserDto.referredBy || null,
        amount: 100,
        totalEarned: 100,
        totalReferred: 0

    });


    //5. save user to db
    const savedUser = await newUser.save(); 
    console.log("Saved User:", savedUser); 

    //! We will implement a code to increase amount for referering users
        if(referringUser){
            await this.referralService.createReferralTracing(
                referringUser._id.toString(),
                savedUser._id.toString()
            )

            await this.userModel.findByIdAndUpdate(referringUser._id, {
                totalEarned: referringUser.totalEarned + 20,
                amount: referringUser.amount + 20,
                totalReffered: referringUser.totalReffered + 1
            });
        }
    

    //6.map user to the response interceptor
    const userResponse: UserResponse = {
         id: savedUser._id.toString(),
        fullName: savedUser.fullname, 
        username: savedUser.username,
        referralCode: savedUser.referralCode,
        referredBy: savedUser.referredBy,
        amount: savedUser.amount,
        totalEarned: savedUser.totalEarned,
        totalReferred: savedUser.totalReferred

    }


    //return back the user response
    return userResponse;
        

}
//UPDATE USER 
async updateUser(id:string, updateUserDto: updateUserDto){

    //check if user is in the db
    const user = await this.userModel.findById(id);

    if(!user){
        throw new BadRequestException( "No user with this id found");
    }

    //prepare things 0n the update
    if(updateUserDto.fullName){
        user.fullname = updateUserDto.fullName

    }

    if(updateUserDto.userName){
        //check if username already exists
        const existingUserName = await this.userModel.findOne({ 
            username: updateUserDto.userName.toLowerCase()});

        if(existingUserName && existingUserName._id.toString() !== id){
            throw new BadRequestException("Username already exists");
        }

        user.username = updateUserDto.userName.toLowerCase();

    }

    //save the updated user
    const updatedUser = await user.save();

    //map to user response
    const userResponse: UserResponse = {
        id: updatedUser._id.toString(),
       fullName: updatedUser.fullname, 
       username: updatedUser.username,
       referralCode: updatedUser.referralCode,
       referredBy: updatedUser.referredBy,
       amount: updatedUser.amount,
       totalEarned: updatedUser.totalEarned,
       totalReferred: updatedUser.totalReferred

}

  //return the user response
return userResponse;


}


//Get a user profile 
async getUserProfile(id:string){
    
    const user = await this.userModel.findById(id);
    if(!user){
        throw new BadRequestException("No user with this id found");
    }

    //if user found map to user response
    const userResponse: UserResponse = {
    id: user._id.toString(),
    fullName: user.fullname,
    username: user.username,
    referralCode: user.referralCode,
    referredBy: user.referredBy,
    amount: user.amount,
    totalEarned: user.totalEarned,
    totalReferred: user.totalReferred
     
     
        }

    return userResponse;
}


//fetch all users
async getAllUsers(){
    const users = await this.userModel.find();

//if no users found
   if(!users || users.length === 0){
    return [];
   }

 //map users to user response
 const userResponse: UserResponse [] = users.map((user) => ({
    id: user._id.toString(),
    fullName: user.fullname,
    username: user.username,
    referralCode: user.referralCode,
    referredBy: user.referredBy,
    amount: user.amount,
    totalEarned: user.totalEarned,
    totalReferred: user.totalReferred
     

 }))
    return userResponse;
    
}

//Authentation services

//1.Login services
async userLogin(userLoginDto: UserLoginDto){

//check if user exists
const user = await this.userModel.findOne({
   username: userLoginDto.userName?.toLocaleLowerCase(),
});

if(!user){
    throw new BadRequestException("Invalid username provided.");

}

//comparing provided password
const isPasswordMatch = await bcrypt.compare(userLoginDto.password, user.password);
if(!isPasswordMatch){
throw new BadRequestException("Incorrect password.");

}

//generating a token
const jwtData = {
    id: user._id.toString(),
    fullName: user.fullname,
    userName: user.username

}

const generatedJwtToken = CommonUtils.generateJwtToken(jwtData);
console.log("GENERATED TOKEN", generatedJwtToken);

return{
    accessToken: generatedJwtToken,
   }
 }


 //service to get own referral code
 async getReferralCode(currentUser){
    const user = await this.userModel.findById(currentUser.id);

    if(!user){
        throw new BadRequestException( "User does not exist")
    }
     
    const userResponse:UserResponse = {
        referralCode:user.referralCode,
    }
    return userResponse;

  }

  //reward management servies
  async addTaskRewardToUser(userId:string, rewardAmount:number){
    const user = await this.userModel.findById(userId);
     if(!user){
        throw new BadRequestException("User not found");
     }

     user.totalEarned += rewardAmount;
     await user.save();

  }


}

