import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Transactions, TransactionSchema } from './schemas/transactions.schema';
import { TransactionsController } from './controllers/transactions.controller';
import { TransactionsService } from './services/transactions.service';
import { User, UserSchema } from 'src/users/schemas/users.schema';

@Module({
    imports: [
        MongooseModule.forFeature([
            { name: Transactions.name, schema: TransactionSchema },
            { name: User.name, schema: UserSchema }
        ])
    ],

    controllers: [
        TransactionsController
    ],
    providers: [
        TransactionsService
    ],
})
export class TransactionsModule {}
