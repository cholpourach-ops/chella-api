import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ExchangeRate, exchangeRateSchema } from './schemas/exchange-rates.schema';
import { HttpModule } from '@nestjs/axios';
import { ExchangeRatesService } from './services/exchange-rates.service';
import { ExchangeRatesController } from './controllers/exchange-rates.controller';

@Module({
    imports: [
        MongooseModule.forFeature([
            {name: ExchangeRate.name, schema: exchangeRateSchema}
        ]),

        HttpModule
    ],

    controllers: [
        ExchangeRatesController
    ],

    providers: [
        ExchangeRatesService
    ]
})

export class ExchangeRatesModule {}
