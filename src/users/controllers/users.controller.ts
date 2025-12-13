import { Body, Controller, Get, Param, Patch, Post, RawBody, Req } from "@nestjs/common";
import { CreateUserDto, updateUserDto, UserLoginDto } from "../dtos/users.dto";
import { UserService } from "../services/users.service";
import { JwtAuthGuard } from "src/commons/guards/jwtauth.guard";

//http:127.0.0.1:3000/chella-api/users
@Controller('users')
export class UsersController {
    constructor(
        private readonly userService: UserService

    ){}

    //chellapi/users/register
    @Post('/register')
    async registerUser(@Body() createUserDto: CreateUserDto){

        const result = await this.userService.registerUser(createUserDto);
        return result;

    }     

    //chellapi/users/update
    @Patch('/update/:id')
    async updateUser(@Param('id') id: string,
     @Body() updateUserDto: updateUserDto){
    
        const result = await this.userService.updateUser(id, updateUserDto);
        return result;
  }

  //chellapi/users/all
  @JwtAuthGuard()
  @Get('/get-all')
  async getAllUsers(@Req() req){
    console.log('Method:' ,req.Method);
    console.log('URL', req.originalUrl);
    console.log('Headers', req.headers);
    console.log('Params', req.params);
    console.log('Body',req.body);
    console.log('Query', req.Query);

    const result = await this.userService.getAllUsers();
    return result;
  }
  

  //chellapi/users/:id
  @Get('/get-profile/:id')
  async getUserProfile(@Param('id') id: string){
    const result = await this.userService.getUserProfile(id);
    return result;
  }

 // to log user in
 //chella-api/users/login
@Post('/login')
async userLogin(@Body() UserLoginDto: UserLoginDto){
  const result = await this.userService.userLogin(UserLoginDto);
  return result
  }
  
  //getting own referralcode
  //chella-api/users/get-myreferral-code
  @JwtAuthGuard()
  @Get('/get-myreferral-code')
  async getReferralCode(@Req() req: any){
    console.log('Method:' ,req.Method);
    console.log('URL', req.originalUrl);
    console.log('Headers', req.headers);
    console.log('Params', req.params);
    console.log('Body',req.body);
    console.log('Query', req.Query);

    console.log('USER INFO',req.user);
    
    const currentUser =req.user;
    const result = await this.userService.getReferralCode(currentUser);
    return result;

  }

}