import { BadRequestException, Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Task, UserTask } from "../schemas/tasks.schema";
import { Model } from "mongoose";
import { Cron, CronExpression } from "@nestjs/schedule";
import { TaskResponse } from "../responses/tasks.response";
import { UserService } from "src/users/services/users.service";

@Injectable()
export class TasksService {
    constructor(
        @InjectModel(Task.name) private readonly taskModel: Model<Task>,
        @InjectModel(UserTask.name) private readonly userTaskModel: Model<UserTask>,

        private readonly usersService: UserService
    ){}

  // backgorund job to create daily tasks
  @Cron(CronExpression.EVERY_10_SECONDS)  
  async createDailyTasks(){
    console.log("HEY WE HAVE CREATED A CRON JOB FOR EVERY 10 MINUTES");
    const today = new Date().toISOString().split('T')[0];

    //!. count today's tasks 
    const tasksCount = await this.taskModel.countDocuments({
        taskDate: today
    });

    if(tasksCount >= 5){
     console.log("Today's tasks already created");
     return;
    }

    //2. let's manage incase of server down and create only missing tasks
    const tasksToCreate = 5 - tasksCount;

    //3. create tasks
    for(let i = 0; i<tasksToCreate; i++){
      const newTask = new this.taskModel({
        title: `Daily Task ${tasksCount +i + 1}`,
        rewardAmount: 10,
        taskDate: today
      });

      await newTask.save();

    }
    console.log(`${tasksToCreate} tasks for today has been created.`);
  }


  //fetch daily tasks
   async getDailyTasks(){
    const today = new Date().toISOString().split('T')[0];

    const todayTasks = await this.taskModel.find({
      taskDate: today
    });

    console.log("Today's Tasks:", todayTasks);

    const response = todayTasks.map((task) => ({
      id: task._id.toString(),
      title: task.title,
      rewardAmount: task.rewardAmount,
      taskDate: task.taskDate
    }));

    return response;
   }
   
   //complete a task
    async completeTask(currentUser, taskId: string){

  //check if tasks exists
    const task = await this.taskModel.findById(taskId);
    if(!task){
      throw new BadRequestException("Task not found");
      
    }

    //check if user has already completed the task
    const alreadyCompletedTaskExists = await this.userTaskModel.exists({
      userId: currentUser.id,
      taskId: taskId
    });

    if(alreadyCompletedTaskExists){
      throw new BadRequestException("Task already completed");
    }

    //createing user tasks instance and save to db
    const UserTask = await this.userTaskModel.create({
      userId: currentUser.id,
      taskId: taskId,
      isCompleted: true
    });

    const  savedUserTask = await UserTask.save();
    //update user totalEarned reward(field)
    const updatedUser = await this.usersService.addTaskRewardToUser(currentUser.id,
      task.rewardAmount);

      // use interceptor
      const response: TaskResponse = {
        id: savedUserTask._id.toString(),
        title: task.title,
        rewardAmount: task.rewardAmount,
        taskDate: task.taskDate
      }

      return response;
    }
    
   //fetch my completed tasks
   async getMyCompletedTasks(currentUser){
    //get complteted tasks from userTask collection
    const userTasks  = await this.userTaskModel.find({
      userId: currentUser.id,
      isCompleted: true
    });

    const taskIds = userTasks.map((userTask) => userTask.taskId);

    const tasks = await this.taskModel.find({
      _id: { $in: taskIds }
    });

    //preparing response 
    const response: TaskResponse[] = tasks.map((task) => ({
      id: task._id.toString(),
      title: task.title,
      rewardAmount: task.rewardAmount,
      taskDate: task.taskDate,
      isCompleted: true
    }));

    return response;
  }

}
