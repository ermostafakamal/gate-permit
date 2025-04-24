import { ApiProperty } from "@nestjs/swagger";

export class CreateUomDto {
    @ApiProperty()
    uomId: number;

    @ApiProperty()
    uomName: string;

   

    @ApiProperty()
    isActive: boolean;

    @ApiProperty()
    createdAt: Date;

    @ApiProperty()
    createdUser: string;

    @ApiProperty()
    updatedUser: string;


    @ApiProperty()
    versionFlag: number;
}