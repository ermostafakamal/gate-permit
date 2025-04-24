export class CreateUomDto {
    uomId:number;
    uomName: string;
    createdUser: string;
    updatedUser?:string;
    isActive?:boolean;
    constructor(uomId:number,uomName: string, createdUser: string,updatedUser?:string,isActive?:boolean) {
        this.uomId =uomId;
        this.uomName = uomName;
        this.createdUser = createdUser;
        this.updatedUser = updatedUser;
        this.isActive = isActive;
    }
}