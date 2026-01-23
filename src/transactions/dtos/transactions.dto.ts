import { IsNumber, IsString, Max, Min } from "class-validator";

export class TransferDto {
  @IsString()  
  receiverUserName: string;

  @IsNumber()
  @Min(10, {message: "Minimum transfer amount is 10."})
  @Max(150, {message: "Maximum transfer amount is 150."})
  amount: number;
   

}