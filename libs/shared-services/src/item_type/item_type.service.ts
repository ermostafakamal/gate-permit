import { CreateItemTypeDto, UnitReq } from "libs/shared-models";
import { CommonAxiosServicePms } from "../common-axios-service-prs";
import { AxiosRequestConfig } from "axios";

export class ItemTypeService extends CommonAxiosServicePms {
    private itemTypeController = '/itemType-controller'
    

    async createItemType(createDto: CreateItemTypeDto): Promise<any> {
        return await this.axiosPostCall(this.itemTypeController +'/createItemType', createDto, );
    }
    async updateItemType(createDto: CreateItemTypeDto): Promise<any> {
        return await this.axiosPostCall(this.itemTypeController +'/updateItemType', createDto, );
    }
    async getAllItemType(): Promise<any> {
        return await this.axiosGetCall(this.itemTypeController + '/getAllItemType')
    }
    
    async activateOrDeactivateItemType(  req: CreateItemTypeDto): Promise<any> {
        return this.axiosPostCall(this.itemTypeController + '/activateOrDeactivateItemType', req)
      }

    }