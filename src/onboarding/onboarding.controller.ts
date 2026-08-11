import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { OnboardingService } from './onboarding.service';
import { SaveOnboardingDto } from './dto/save-onboarding.dto';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('onboarding')
export class OnboardingController {
  constructor(private readonly onboardingService: OnboardingService) {}

  @Get()
  getAnswers(@Req() req) {
    return this.onboardingService.getAnswers(req.user.sub);
  }

  @Post()
  saveAnswers(@Req() req, @Body() dto: SaveOnboardingDto) {
    return this.onboardingService.saveAnswers(req.user.sub, dto);
  }
}
