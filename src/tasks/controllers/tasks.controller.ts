import { Controller, Get, Param, Patch, Post, Req } from "@nestjs/common";
import { TasksService } from "../services/tasks.service";
import { JwtAuthGuard } from "src/commons/guards/jwtauth.guard";

@Controller('tasks')
 export class TasksController{
    constructor(
        private readonly tasksService: TasksService,
    ) {}
  
  @JwtAuthGuard()  
  @Get('/get-today-tasks')  
  async getTodayTasks(){
    const result = await this.tasksService.getDailyTasks();
    return result;
  }

    @JwtAuthGuard()
    @Patch('/completed-tasks/:taskId')
    async getCompletedTasks(@Param('taskId') taskId: string, @Req() req){
       const currentUser = req.user;
       const result = await this.tasksService.completeTask(taskId, currentUser);
       return result;

    }
  
  }

