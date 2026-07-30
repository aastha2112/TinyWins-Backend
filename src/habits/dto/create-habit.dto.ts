import { IsArray, IsInt, IsNotEmpty, IsOptional, IsString } from "class-validator"

export class CreateHabitDto {
    @IsString()
    @IsNotEmpty()
    title!: string

    @IsOptional()
    @IsString()
    subtitle?: string

    @IsOptional()
    @IsString()
    icon?: string

    @IsOptional()
    @IsString()
    color?: string

    @IsArray()
    @IsOptional()
    @IsInt({each: true})
    frequency?: number[]
}
