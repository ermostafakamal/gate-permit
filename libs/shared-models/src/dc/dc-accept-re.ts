import { AcceptableEnum } from "../enum/is-acceptable";
import { StatusEnum } from "../enum/status-enum";

export class AcceptReq{
    dcId?:number;
    isAccepted?:AcceptableEnum;
    acceptedUser?:number;
    status?:StatusEnum;
    isAssignable?:AcceptableEnum;
    constructor(isAccepted?:AcceptableEnum, acceptedUser?:number,status?:StatusEnum,isAssignable?:AcceptableEnum){
        this.isAccepted = isAccepted;
        this.acceptedUser = acceptedUser;
        this.status = status;
        this.isAssignable = isAssignable;
    }
}