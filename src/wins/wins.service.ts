import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';

const POINTS_PER_WIN = 10;

@Injectable()
export class WinsService {
  constructor(private prisma: PrismaService) {}

  async getWins(userId: string, dateStr?: string) {
    if (dateStr) {
      const normalizedDate = new Date(dateStr);
      return this.prisma.win.findMany({
        where: { userId, date: normalizedDate },
      });
    }
    return this.prisma.win.findMany({ where: { userId } });
  }

  private findPreviousScheduledDate(
    fromDate: Date,
    frequency: number[],
  ): Date | null {
    if (!frequency || frequency.length === 0) return null;

    const cursor = new Date(fromDate);
    for (let i = 1; i <= 7; i++) {
      cursor.setDate(cursor.getDate() - 1);
      const dayOfWeek = cursor.getDay();
      if (frequency.includes(dayOfWeek)) {
        return new Date(
          Date.UTC(
            cursor.getFullYear(),
            cursor.getMonth(),
            cursor.getDate(),
            0,
            0,
            0,
            0,
          ),
        );
      }
    }
    return null;
  }

  private isSameDate(a: Date | null, b: Date | null): boolean {
    if (!a || !b) return false;
    return a.toISOString().split('T')[0] === b.toISOString().split('T')[0];
  }

  async toggleWin(habitId: string, userId: string, dateStr?: string) {
    const habit = await this.prisma.habit.findFirst({
      where: { id: habitId, userId },
    });
    if (!habit) {
      throw new NotFoundException('Habit not found');
    }

    const rawDate = dateStr ? new Date(dateStr) : new Date();
    const normalizedDate = new Date(
      rawDate.getFullYear(),
      rawDate.getMonth(),
      rawDate.getDate(),
      0,
      0,
      0,
      0,
    );
    const prismaDate = new Date(
      Date.UTC(
        normalizedDate.getFullYear(),
        normalizedDate.getMonth(),
        normalizedDate.getDate(),
        0,
        0,
        0,
        0,
      ),
    );
    const existing = await this.prisma.win.findUnique({
      where: { habitId_date: { habitId, date: prismaDate } },
    });

    if (existing) {
      return this.undoWin(
        existing.id,
        habit,
        normalizedDate,
        prismaDate,
        userId,
      );
    }
    return this.markWin(habitId, habit, normalizedDate, prismaDate, userId);
  }

  private async markWin(
    habitId: string,
    habit: {
      frequency: number[];
      currentStreak: number;
      longestStreak: number;
      lastCompletedDate: Date | null;
    },
    normalizedDate: Date,
    prismaDate: Date,
    userId: string,
  ) {
    const previousScheduledDate = this.findPreviousScheduledDate(
      normalizedDate,
      habit.frequency,
    );
    const streakContinues = this.isSameDate(
      habit.lastCompletedDate,
      previousScheduledDate,
    );

    const newCurrentStreak = streakContinues ? habit.currentStreak + 1 : 1;
    const isComeback = !streakContinues && habit.lastCompletedDate !== null;
    const newLongestStreak = Math.max(habit.longestStreak, newCurrentStreak);

    const [win] = await this.prisma.$transaction([
      this.prisma.win.create({
        data: { habitId, userId, date: prismaDate },
      }),
      this.prisma.habit.update({
        where: { id: habitId },
        data: {
          currentStreak: newCurrentStreak,
          longestStreak: newLongestStreak,
          lastCompletedDate: prismaDate,
          totalWins: { increment: 1 },
        },
      }),
      this.prisma.user.update({
        where: { id: userId },
        data: { points: { increment: POINTS_PER_WIN } },
      }),
    ]);

    return {
      completed: true,
      win,
      currentStreak: newCurrentStreak,
      longestStreak: newLongestStreak,
      isComeback,
    };
  }

  private async undoWin(
    winId: string,
    habit: {
      id: string;
      frequency: number[];
      currentStreak: number;
      totalWins: number;
    },
    normalizedDate: Date,
    prismaDate: Date,
    userId: string,
  ) {
    // Find most recent win before this one to correctly restore lastCompletedDate
    const previousWin = await this.prisma.win.findFirst({
      where: { habitId: habit.id, date: { lt: prismaDate } },
      orderBy: { date: 'desc' },
    });

    const [, updatedHabit] = await this.prisma.$transaction([
      this.prisma.win.delete({ where: { id: winId } }),
      this.prisma.habit.update({
        where: { id: habit.id },
        data: {
          currentStreak: Math.max(0, habit.currentStreak - 1),
          lastCompletedDate: previousWin ? previousWin.date : null,
          totalWins: { decrement: 1 },
        },
      }),
      this.prisma.user.update({
        where: { id: userId },
        data: { points: { decrement: POINTS_PER_WIN } },
      }),
    ]);

    return {
      completed: false,
      currentStreak: updatedHabit.currentStreak,
    };
  }
}
