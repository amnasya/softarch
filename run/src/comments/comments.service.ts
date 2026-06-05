import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import axios from 'axios';

import { PrismaService } from '../prisma/prisma.service';
import { CreateCommentDto } from './dto/create-comment.dto';

@Injectable()
export class CommentsService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateCommentDto, user: { userId: string; role: string }) {
    if (dto.user_id !== user.userId) {
      throw new ForbiddenException('Invalid user');
    }

    const run = await this.prisma.run.findFirst({
      where: { run_id: dto.run_id },
    });

    if (!run) {
      throw new BadRequestException('Run not found');
    }

    const { v4: uuid } = await import('uuid');

    return this.prisma.comment.create({
      data: {
        comment_id: uuid(),
        run_id: dto.run_id,
        user_id: dto.user_id,
        comment: dto.comment,
        created_at: new Date(),
      },
    });
  }

  async delete(id: string, user: { userId: string; role: string }) {
    const comment = await this.prisma.comment.findFirst({
      where: { comment_id: id },
    });

    if (!comment) {
      throw new NotFoundException('Comment not found');
    }

    if (comment.user_id !== user.userId) {
      throw new ForbiddenException('Forbidden');
    }

    return this.prisma.comment.delete({
      where: { comment_id: id },
    });
  }
}