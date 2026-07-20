import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import { AnalyticsService } from './analytics.service';
// Replace this with the actual path of your JWT/Auth Guard
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard'; 

@Controller('analytics')
@UseGuards(JwtAuthGuard) 
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get()
  async getAnalytics(@Req() req: any) {
    const userId = req.user.sub; 
    return this.analyticsService.getAnalyticsData(userId);
  }
}