import { Controller, Get, Post, Body, Patch, Param, Delete, Req } from '@nestjs/common';
import { HabitsService } from './habits.service';
import { CreateHabitDto } from './dto/create-habit.dto';
import { UpdateHabitDto } from './dto/update-habit.dto';

@Controller('habits')
export class HabitsController {
  constructor(private readonly habitsService: HabitsService) {}

  @Post()
  create(@Body() createHabitDto: CreateHabitDto, @Req() req) {
    return this.habitsService.create(createHabitDto, req.user.sub);
  }

  @Get()
  findAll(@Req() req) {
    return this.habitsService.findAll(req.user.sub);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @Req() req) {
    return this.habitsService.findOne(id, req.user.sub);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateHabitDto: UpdateHabitDto,  @Req() req) {
    return this.habitsService.update(id, updateHabitDto, req.user.sub);
  }

  @Delete(':id')
  remove(@Param('id') id: string , @Req() req) {
    return this.habitsService.remove(id, req.user.sub);
  }
}
