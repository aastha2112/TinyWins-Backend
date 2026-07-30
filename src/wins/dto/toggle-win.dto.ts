import { IsDateString, IsNotEmpty, IsOptional, IsString } from "class-validator"


export class ToggleWin {
    @IsString()
    @IsNotEmpty()
    habitId!: string
  
    @IsOptional()
    @IsDateString()
    date?: string
}