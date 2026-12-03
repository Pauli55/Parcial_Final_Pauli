import { ArrayNotEmpty, IsArray, IsUUID } from "class-validator";

export class AssignStudentsDto {

    @IsArray()
    @ArrayNotEmpty()
    @IsUUID("4", { each: true })
    studentIds: string[];
}
