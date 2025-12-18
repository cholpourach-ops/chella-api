import { Module } from '@nestjs/common';
import { UsersController } from './controllers/users.controller';
import { UserService } from './services/users.service';
import { Mongoose } from 'mongoose';
import { MongooseModule } from '@nestjs/mongoose';
import { User, UserSchema } from './schemas/users.schema';
import { Referral, referralSchema } from 'src/referrals/schemas/referrals.schema';
import { ReferralService } from 'src/referrals/services/referrals.service';
@Module({
  imports: [
    MongooseModule.forFeature([
        { name: User.name, schema: UserSchema},
        { name: Referral.name, schema: referralSchema},

        
    ])
  ],

    controllers: 
    [UsersController],
    providers:
     [
      UserService,
      ReferralService
    ],
     
})

export class UsersModule {
    
}
