import { IsInt, IsOptional, IsString, Max, Min, MinLength } from "class-validator";

export class CreateClubDto {

    @IsString()
    @MinLength(3)
    name: string;

    @IsString()
    @IsOptional()
    description?: string;

    @IsInt()
    @Min(2)
    @Max(50)
    maxMembers: number;
}
