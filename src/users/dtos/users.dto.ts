import { IsNotEmpty, IsOptional, IsString } from "class-validator";

export class CreateUserDto{
    @IsString()
    fullName: string;
    @IsString()
    userName: string;
    @IsString()
    password: string;
    @IsString()
    @IsOptional()
    referredBy: string;

}
export class updateUserDto{
    @IsString()
    @IsOptional()
    fullName?: string;
    @IsOptional()
    @IsString()
    userName?: string;
}

export class UserLoginDto{
    @IsString()
    @IsNotEmpty()
    userName?: string;
    @IsNotEmpty()
    @IsString()
    password: string;
}