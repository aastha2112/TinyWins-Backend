import { WinsService } from './wins.service';
import { Controller, Get } from "@nestjs/common";


@Controller('wins')
export class WinsController {
    constructor (private winsService : WinsService){}

    @Get('wins')
    getAllWins(){
        return this.winsService.getWins()
    }


}