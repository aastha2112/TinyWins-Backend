import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "src/prisma/prisma.service";
@Injectable()
export class WinsService{
    constructor(
        private prisma: PrismaService,
    ){}

    async getWins(userId: string, dateStr? : string){
       if (dateStr){
        const normalizedDate = new Date(dateStr)
        return await this.prisma.win.findMany({
            where: {userId, date: normalizedDate}
        })
       }
       return this.prisma.win.findMany({
        where: {userId}
       })
    }


    async toggleWin(habitId: string, userId: string, dateStr?: string){
const habit = await this.prisma.habit.findFirst({
    where: {id: habitId, userId}
})

if(!habit){
    throw new NotFoundException('Habit not found')
}

const rawDate = dateStr ? new Date(dateStr) : new Date()
const normalizedDate = new Date(rawDate.toISOString().split('T')[0])


const existing = await this.prisma.win.findUnique({
    where: { habitId_date: { habitId, date: normalizedDate } },
  })

  if (existing) {
    await this.prisma.win.delete({ where: { id: existing.id } })
    return { completed: false }
  }

  const win = await this.prisma.win.create({
    data: { habitId, userId, date: normalizedDate },
  })
  return { completed: true, win }

    }

    async deleteWin(){}

}