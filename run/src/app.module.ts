import { Module } from '@nestjs/common';

import { PrismaModule } from './prisma/prisma.module';
import { RunsModule } from './runs/runs.module';
import { CommentsModule } from './comments/comments.module';
import { AdminModule } from './admin/admin.module';

@Module({
  imports: [PrismaModule, RunsModule, CommentsModule, AdminModule],
})
export class AppModule {}