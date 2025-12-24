import { Controller, Get, Req } from "@nestjs/common";
import { ReferralService } from "../services/referrals.service";
import { JwtAuthGuard } from "src/commons/guards/jwtauth.guard";

@Controller('referrals')
export class ReferralsController{
    constructor(
        private readonly referralService: ReferralService  
    ){}

   @JwtAuthGuard()
   @Get('/my-referrer')
    async getMyReferrer(@Req() req: any){
        return this.referralService.getMyReferrer(req.user);
    }

    @JwtAuthGuard()
    @Get('/my-referred-users')
       async getMyReferredUsers(@Req() req: any){
           return this.referralService.getMyReferredUsers(req.user);
       }

}