import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { SaveOnboardingDto } from './dto/save-onboarding.dto';

@Injectable()
export class OnboardingService {
  constructor(private prisma: PrismaService) {}

  async saveAnswers(userId: string, dto: SaveOnboardingDto) {
    const saved = await this.prisma.$transaction(
      dto.answers.map((item) =>
        this.prisma.onboardingAnswer.upsert({
          where: {
            userId_questionKey: {
              userId,
              questionKey: item.questionKey,
            },
          },
          update: { answer: item.answer },
          create: {
            userId,
            questionKey: item.questionKey,
            answer: item.answer,
          },
        }),
      ),
    );

    return saved.map(({ questionKey, answer, updatedAt }) => ({
      questionKey,
      answer,
      updatedAt,
    }));
  }

  async getAnswers(userId: string) {
    const answers = await this.prisma.onboardingAnswer.findMany({
      where: { userId },
      orderBy: { createdAt: 'asc' },
      select: { questionKey: true, answer: true, updatedAt: true },
    });
    return answers;
  }
}
