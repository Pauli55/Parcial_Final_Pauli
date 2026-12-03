import { IsInt, IsPositive, IsString, Matches, MinLength } from "class-validator";

export class CreateProgramDto {

    @IsString()
    @MinLength(3)
    name: string;

    @IsString()
    @Matches(/^[A-Z]{3,6}$/, { message: "code must have between 3 and 6 uppercase letters" })
    code: string;

    @IsInt()
    @IsPositive()
    credits: number;
}
