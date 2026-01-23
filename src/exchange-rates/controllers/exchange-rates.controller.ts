import { Body, Controller, Get, Post } from "@nestjs/common";
import { ExchangeRatesService } from "../services/exchange-rates.service";
import { RateConversionDto } from "../dtos/exchange-rates.dto";

@Controller('exchange-rates')
export class ExchangeRatesController {
    constructor(
        private readonly exchangeRatesService: ExchangeRatesService
    ){}
    @Post('/convert-rate')
    async convertRate(@Body() rateConversionDto: RateConversionDto){
        const result = await this.exchangeRatesService.currencyConversion(rateConversionDto);
        return result;
    }

    @Get('/today-rate')
    async getTodayRate(){
        const result = await this.exchangeRatesService.getTodayExchangeRate();
        return result;
    }
}