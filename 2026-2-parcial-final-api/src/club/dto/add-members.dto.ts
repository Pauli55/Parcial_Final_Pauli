import { ArrayNotEmpty, IsArray, IsEmail } from "class-validator";

export class AddMembersDto {

    @IsArray()
    @ArrayNotEmpty()
    @IsEmail({}, { each: true })
    emails: string[];
}
