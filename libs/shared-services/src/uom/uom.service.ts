import { CreateUomDto } from "libs/shared-models";
import { CommonAxiosServicePms } from "../common-axios-service-prs";

export class UomService extends CommonAxiosServicePms {
    private UomController = '/uom-controller'
   

    async createUom(createDto: CreateUomDto): Promise<any> {
        return await this.axiosPostCall(this.UomController +'/createUom', createDto, );
    }
    async updateUom(createDto: CreateUomDto): Promise<any> {
        return await this.axiosPostCall(this.UomController +'/updateUom', createDto, );
    }
    async getAllUom(): Promise<any> {
        return await this.axiosGetCall(this.UomController + '/getAllUom')
    }
   
    async activateOrDeactivateUom(  req: CreateUomDto): Promise<any> {
        return this.axiosPostCall(this.UomController + '/activateOrDeactivateUom', req)
      }

   
}