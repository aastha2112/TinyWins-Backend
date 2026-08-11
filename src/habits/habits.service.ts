import { Habit } from './entities/habit.entity';
import { Injectable } from '@nestjs/common';
import { CreateHabitDto } from './dto/create-habit.dto';
import { UpdateHabitDto } from './dto/update-habit.dto';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class HabitsService {
  constructor(private prisma: PrismaService) {}

  create(dto: CreateHabitDto, userId: string) {
    return this.prisma.habit.create({
      data: { ...dto, userId },
    });
  }

  findAll(userId: string) {
    return this.prisma.habit.findMany({ where: { userId, isActive: true } });
  }

  findOne(id: string, userId: string) {
    return this.prisma.habit.findUnique({ where: { id, userId } });
  }

  update(id: string, dto: UpdateHabitDto, userId: string) {
    return this.prisma.habit.updateMany({ where: { id, userId }, data: dto });
  }

  remove(id: string, userId: string) {
    return this.prisma.habit.updateMany({
      where: { id, userId },
      data: { isActive: false },
    });
  }
}
