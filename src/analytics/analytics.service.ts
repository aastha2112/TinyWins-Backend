import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class AnalyticsService {
  constructor(private prisma: PrismaService) {}

  async getAnalyticsData(userId: string) {
    if (!userId) {
      throw new UnauthorizedException(
        'Invalid user identification token contexts',
      );
    }

    const habits = await this.prisma.habit.findMany({
      where: { userId, isActive: true },
      include: {
        wins: {
          where: { userId },
        },
      },
    });

    const now = new Date();
    const todayDayOfWeek = now.getDay();
    const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

    //  SCOPE 1: TODAY
    const activeToday = habits.filter((h) =>
      h.frequency.includes(todayDayOfWeek),
    );
    const winsToday = habits.filter((h) =>
      h.wins.some((w) => w.date.toISOString().split('T')[0] === todayStr),
    );

    let empatheticMessage =
      "Every single tiny win counts. Let's see what we can do today! 🌱";
    if (activeToday.length > 0) {
      const completionRate = winsToday.length / activeToday.length;
      if (completionRate === 1) {
        empatheticMessage = 'Incredible! Absolute perfect completion today! 🎉';
      } else if (completionRate >= 0.5) {
        empatheticMessage =
          'Look at that progress! You are doing great, keep going! ✨';
      } else if (winsToday.length > 0) {
        empatheticMessage =
          'A win is a win, no matter how small! Proud of you for showing up. 💫';
      }
    }

    //  SCOPE 2: WEEKLY GRID
    const currentDay = now.getDay();
    const distanceToMonday = currentDay === 0 ? 6 : currentDay - 1;

    const monday = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() - distanceToMonday,
    );

    // Build the 7 days of the current week explicitly as YYYY-MM-DD local strings
    const weekDaysInfo = Array.from({ length: 7 }).map((_, i) => {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);

      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      const dateStr = `${year}-${month}-${day}`;

      return {
        dateStr,
        dayOfWeek: d.getDay(),
      };
    });

    const calendarDays = Array.from({ length: 30 })
      .map((_, i) => {
        const d = new Date(
          now.getFullYear(),
          now.getMonth(),
          now.getDate() - i,
        );
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
      })
      .reverse();

    const formattedHabitsData = habits.map((h) => {
      const weeklyHistory = {};
      const dayLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

      weekDaysInfo.forEach(({ dateStr, dayOfWeek }) => {
        const dayLabel = dayLabels[dayOfWeek];
        const isScheduled = h.frequency.includes(dayOfWeek);

        const hasWon = h.wins.some(
          (w) => w.date.toISOString().split('T')[0] === dateStr,
        );

        weeklyHistory[dayLabel] = {
          isScheduled,
          status: hasWon
            ? 'COMPLETED'
            : isScheduled && dateStr <= todayStr
              ? 'MISSED'
              : 'PENDING',
        };
      });

      const calendarHistory = calendarDays.map((dateStr) => {
        const hasWon = h.wins.some(
          (w) => w.date.toISOString().split('T')[0] === dateStr,
        );
        return {
          date: dateStr,
          completed: hasWon,
        };
      });

      return {
        id: h.id,
        title: h.title,
        icon: h.icon,
        color: h.color,
        weeklyHistory,
        calendarHistory,
      };
    });

    //  SCOPE 3: OVERALL ACCUMULATIONS
    const totalWins = habits.reduce((sum, h) => sum + (h.totalWins ?? 0), 0);
    const bestCurrentStreak = habits.length
      ? Math.max(...habits.map((h) => h.currentStreak ?? 0))
      : 0;
    const overallLongestStreak = habits.length
      ? Math.max(...habits.map((h) => h.longestStreak ?? 0))
      : 0;

    return {
      today: {
        completedCount: winsToday.length,
        totalCount: activeToday.length,
        empatheticMessage,
        habits: activeToday.map((h) => ({
          id: h.id,
          title: h.title,
          icon: h.icon,
          color: h.color,
          completed: h.wins.some(
            (w) => w.date.toISOString().split('T')[0] === todayStr,
          ),
        })),
      },
      weekly: formattedHabitsData.map((h) => ({
        id: h.id,
        title: h.title,
        icon: h.icon,
        color: h.color,
        history: h.weeklyHistory,
      })),
      overall: {
        bestCurrentStreak,
        overallLongestStreak,
        totalWins,
        habitsCalendar: formattedHabitsData.map((h) => ({
          id: h.id,
          title: h.title,
          icon: h.icon,
          color: h.color,
          calendarHistory: h.calendarHistory,
        })),
      },
    };
  }
}
