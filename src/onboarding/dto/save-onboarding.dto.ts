import { Type } from 'class-transformer';
import {
  ArrayNotEmpty,
  IsArray,
  IsNotEmpty,
  IsString,
  ValidateNested,
} from 'class-validator';

export class OnboardingAnswerItem {
  @IsString()
  @IsNotEmpty()
  questionKey!: string;

  @IsNotEmpty()
  answer!: string | string[];
}

export class SaveOnboardingDto {
  @IsArray()
  @ArrayNotEmpty()
  @ValidateNested({ each: true })
  @Type(() => OnboardingAnswerItem)
  answers!: OnboardingAnswerItem[];
}
