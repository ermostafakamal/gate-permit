export class CreateItemTypeDto {
    itemTypeId:number;
    itemTypeName: string;
    createdUser: string;
    updatedUser?:string;
    isActive?:boolean;
    constructor(itemTypeId:number,itemTypeName: string,  createdUser: string,updatedUser?:string,isActive?:boolean) {
        this.itemTypeId =itemTypeId;
        this.itemTypeName = itemTypeName;
        this.createdUser = createdUser;
        this.updatedUser = updatedUser;
        this.isActive = isActive;
    }
}