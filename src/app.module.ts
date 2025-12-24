import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UsersModule } from './users/users.module';
import { ReferralsModule } from './referrals/referrals.module';
import { TasksModule } from './tasks/tasks.module';
import { TransactionsModule } from './transactions/transactions.module';
import { ExchangeRatesModule } from './exchange-rates/exchange-rates.module';
import { MongooseModule } from '@nestjs/mongoose';
import { ConfigModule } from '@nestjs/config';
import { JwtStrategy } from './commons/guards/jwt.strategy';
import { ScheduleModule } from '@nestjs/schedule';

@Module({
  imports: [
   ConfigModule.forRoot({
    isGlobal: true,
   }),

    MongooseModule.forRoot(process.env.MONGO_URI || ""),
    
    UsersModule, 
    ReferralsModule, 
    TasksModule, 
    TransactionsModule,
    ExchangeRatesModule,
    ScheduleModule.forRoot(),
    ],
  controllers: [AppController],
  providers: [AppService,
    JwtStrategy
  ],
})
export class AppModule {}
