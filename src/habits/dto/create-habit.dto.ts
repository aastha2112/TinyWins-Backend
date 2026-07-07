import { IsArray, IsInt, IsNotEmpty, IsOptional, IsString } from "class-validator"

export class CreateHabitDto {
    @IsString()
    @IsNotEmpty()
    title: String

    @IsOptional()
    @IsString()
    icon?: String

    @IsOptional()
    @IsString()
    color?: String

    @IsArray()
    @IsInt({each: true})
    frequency?: Number[]
}
