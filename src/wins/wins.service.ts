import { Injectable } from "@nestjs/common";
import { PrismaService } from "src/prisma/prisma.service";



@Injectable()
export class WinsService{
    constructor(
        private prisma: PrismaService,
    ){}

    async getWins(){

    }

    async getSingleWin(){}

    async addWin(){}

    async updateWin(){

    }

    async deleteWin(){}

}