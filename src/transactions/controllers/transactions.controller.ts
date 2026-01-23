import { Body, Controller, Get, Inject, Post, Req } from "@nestjs/common";
import { TransactionsService } from "../services/transactions.service";
import { JwtAuthGuard } from "src/commons/guards/jwtauth.guard";
import { TransferDto } from "../dtos/transactions.dto";

@Controller('transactions')
 export class TransactionsController{
    constructor(
        private readonly transactionsService: TransactionsService
    ) {}

    @JwtAuthGuard()
    @Post('/do-transfer')
    async transfer(@Body() transferDto: TransferDto, @Req() req ){
        const result = await this.transactionsService.transfer( req.user, transferDto);
        return result;
    }

    @JwtAuthGuard()
    @Get('/get-transactions')
    async getTransactions(@Req() req ){
        const result = await this.transactionsService.getTransactions( req.user);
        return result;
    }
 }