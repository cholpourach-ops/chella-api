/* eslint-disable prettier/prettier */
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Referral, referralSchema } from './schemas/referrals.schema';
import { ReferralService } from './services/referrals.service';

@Module({
    imports: [
        MongooseModule.forFeature([
            { name: Referral.name, schema: referralSchema}
        ])
    ],

    controllers: [

    ],

    providers: [
        ReferralService
    ]
})
export class ReferralsModule {}
