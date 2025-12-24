import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Task, taskSchema, UserTask, userTaskSchema } from './schemas/tasks.schema';
import { TasksService } from './services/tasks.service';
import { TasksController } from './controllers/tasks.controller';
import { UserService } from 'src/users/services/users.service';
import { ReferralService } from 'src/referrals/services/referrals.service';
import { User, UserSchema } from 'src/users/schemas/users.schema';
import { Referral, referralSchema } from 'src/referrals/schemas/referrals.schema';

@Module({
    imports: [
        MongooseModule.forFeature([
            { name: Task.name, schema: taskSchema},
            {name: UserTask.name, schema: userTaskSchema},
            {name: User.name, schema: UserSchema},
            {name: Referral.name, schema: referralSchema}
        ])
    ],
    controllers: [
        TasksController
    ],
    providers: [
        TasksService,
        UserService,
        ReferralService
        
    ],
})
export class TasksModule {}
