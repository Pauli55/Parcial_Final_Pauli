import { Column, Entity, ManyToOne, OneToMany, PrimaryGeneratedColumn } from "typeorm";
import { Student } from "../../student/entities/student.entity";
import { User } from "../../user/entities/user.entity";

@Entity()
export class Club {

    @PrimaryGeneratedColumn("uuid")
    id: string;

    @Column({ type: "text", unique: true })
    name: string;

    @Column({ type: "text", nullable: true })
    description?: string;

    @Column("int")
    maxMembers: number;

    @OneToMany(() => Student, (student) => student.club)
    members?: Student[];

    @ManyToOne(() => User, { nullable: true })
    createdBy?: User;
}
