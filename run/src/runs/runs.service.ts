import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import axios from 'axios';

import { PrismaService } from '../prisma/prisma.service';
import { CreateRunDto } from './dto/create-run.dto';
import { RunStatus } from '../common/enums/run-status.enum';
import { formatDuration } from '../common/utils/format-duration';

type CategoryPayload = {
  run_category_id?: string;
  run_category_name?: string;
  game_id?: string;
  game?: { game_id?: string; game_name?: string; description?: string };
} | null;

type RunnerPayload = {
  user_id?: string;
  username?: string;
  email?: string;
  country?: string;
  role?: string;
} | null;

@Injectable()
export class RunsService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateRunDto, user: { userId: string; role: string }) {
    try {
      await axios.get(
        `${process.env.GAME_SERVICE_URL}/api/categories/${dto.run_category_id}`,
      );
    } catch {
      throw new BadRequestException('Run category not found');
    }

    const { v4: uuid } = await import('uuid');

    return this.prisma.run.create({
      data: {
        run_id: uuid(),
        run_category_id: dto.run_category_id,
        user_id: user.userId,
        vod_url: dto.vod_url,
        run_duration: BigInt(dto.run_duration),
        submitted_at: new Date(),
        status: RunStatus.PENDING,
      },
    });
  }

  async getRunsByCategory(categoryId: string) {
    try {
      await axios.get(
        `${process.env.GAME_SERVICE_URL}/api/categories/${categoryId}`,
      );
    } catch {
      throw new NotFoundException('Run category not found');
    }

    const runs = await this.prisma.run.findMany({
      where: {
        run_category_id: categoryId,
        status: RunStatus.ACCEPTED,
      },
      orderBy: {
        run_duration: 'asc',
      },
    });

    return Promise.all(
      runs.map(async (run) => {
        let runner: RunnerPayload = null;
        let category: CategoryPayload = null;

        try {
          const [userRes, catRes] = await Promise.all([
            axios.get(`${process.env.AUTH_SERVICE_URL}/api/users/${run.user_id}/profile`),
            axios.get(`${process.env.GAME_SERVICE_URL}/api/categories/${categoryId}`),
          ]);
          runner = userRes.data ?? null;
          category = catRes.data ?? null;
        } catch {
          // ignore if service unavailable
        }

        return {
          run_id: run.run_id,
          run_duration: formatDuration(Number(run.run_duration)),
          vod_url: run.vod_url,
          submitted_at: run.submitted_at,
          status: run.status,
          runner,
          game: category?.game ?? null,
          category_name: category?.run_category_name ?? null,
        };
      }),
    );
  }

  async getRunsByUser(userId: string, currentUser: { userId: string; role: string }) {
    const isOwnProfile = currentUser.userId === userId;

    const runs = await this.prisma.run.findMany({
      where: {
        user_id: userId,
        ...(isOwnProfile ? {} : { status: RunStatus.ACCEPTED }),
      },
      orderBy: {
        submitted_at: 'desc',
      },
    });

    return Promise.all(
      runs.map(async (run) => {
        let category: CategoryPayload = null;
        try {
          const catRes = await axios.get(
            `${process.env.GAME_SERVICE_URL}/api/categories/${run.run_category_id}`,
          );
          category = catRes.data ?? null;
        } catch {
          // ignore
        }

        return {
          run_id: run.run_id,
          run_category_id: run.run_category_id,
          run_duration: formatDuration(Number(run.run_duration)),
          vod_url: run.vod_url,
          submitted_at: run.submitted_at,
          status: run.status,
          category_name: category?.run_category_name ?? null,
          game_name: category?.game?.game_name ?? null,
        };
      }),
    );
  }

  async getRunDetail(id: string) {
    const run = await this.prisma.run.findUnique({
      where: { run_id: id },
    });

    if (!run) {
      throw new NotFoundException('Run not found');
    }

    const comments = await this.prisma.comment.findMany({
      where: { run_id: id },
    });

    let runner: RunnerPayload = null;
    let category: CategoryPayload = null;

    try {
      const [userRes, catRes] = await Promise.all([
        axios.get(`${process.env.AUTH_SERVICE_URL}/api/users/${run.user_id}/profile`),
        axios.get(`${process.env.GAME_SERVICE_URL}/api/categories/${run.run_category_id}`),
      ]);
      runner = userRes.data ?? null;
      category = catRes.data ?? null;
    } catch {
      // ignore if service unavailable
    }

    return {
      run_id: run.run_id,
      run_category_id: run.run_category_id,
      user_id: run.user_id,
      vod_url: run.vod_url,
      run_duration: formatDuration(Number(run.run_duration)),
      submitted_at: run.submitted_at,
      verified_at: run.verified_at,
      status: run.status,
      category_name: category?.run_category_name ?? null,
      game: category?.game ?? null,
      runner,
      comments,
    };
  }
}
