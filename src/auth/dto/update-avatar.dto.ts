import { IsIn, IsNotEmpty, IsString } from 'class-validator';
import { AVATAR_IDS } from '../constants/avatars';
import type { AvatarId } from '../constants/avatars';

export class UpdateAvatarDto {
  @IsString()
  @IsNotEmpty()
  @IsIn(AVATAR_IDS, { message: 'Choose one of the available avatars' })
  avatar!: AvatarId;
}
