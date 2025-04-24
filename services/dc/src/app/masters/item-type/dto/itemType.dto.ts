import { ApiProperty } from "@nestjs/swagger";

export class CreateItemTypeDto {
    @ApiProperty()
    itemTypeId: number;

    @ApiProperty()
    itemTypeName: string;

   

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