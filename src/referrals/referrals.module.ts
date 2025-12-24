/* eslint-disable prettier/prettier */
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Referral, referralSchema } from './schemas/referrals.schema';
import { ReferralService } from './services/referrals.service';
import { ReferralsController } from './controllers/referrals.controller';

@Module({
    imports: [
        MongooseModule.forFeature([
            { name: Referral.name, schema: referralSchema}
        ])
    ],

    controllers: [
        ReferralsController

    ],

    providers: [
        ReferralService
    ]
})
export class ReferralsModule {}
