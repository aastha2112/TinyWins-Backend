import { ToggleWin } from './dto/toggle-win.dto';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { WinsService } from './wins.service';
import { Body, Controller, Get, Post, Query, Req, UseGuards } from "@nestjs/common";

@UseGuards(JwtAuthGuard)
@Controller('wins')
export class WinsController {
    constructor (private winsService : WinsService){}

    @Get()
    getAllWins(@Query('date') date: string, @Req() req){
        return this.winsService.getWins(req.user.sub, date)
    }

    @Post('toggle')
    toggleWin(@Body() dto: ToggleWin, @Req() req){
        return this.winsService.toggleWin(dto.habitId, req.user.sub, dto.date)
    }



}