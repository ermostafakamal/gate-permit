import { Injectable } from "@nestjs/common";
import { CommonResponse } from "libs/shared-models/src/common";
import { UomAdapter } from "./dto/uom.adapter";
import { CreateUomDto } from "./dto/uom.dto";

import { UomEntityRepository } from "./repository/uom.repository";
import { UomEntity } from "./entity/uom.entity";

@Injectable()
export class UomService {
  constructor(
    private uomRepo: UomEntityRepository,
    private uomAdapter: UomAdapter,

  ) { }
  
  

  async createUom(uomDto: CreateUomDto, isUpdate: boolean): Promise<CommonResponse> {
    try {
      console.log('isUpdate============', isUpdate);

      // Convert DTO to Entity
      const convertedUomEntity: UomEntity = this.uomAdapter.convertDtoToEntity(uomDto, isUpdate);
      console.log(convertedUomEntity, 'Converted UOM Entity');

      // Save the entity in the database
      const savedUomEntity: UomEntity = await this.uomRepo.save(convertedUomEntity);
      console.log(savedUomEntity, 'Saved UOM Entity');

      if (savedUomEntity) {
        // Convert saved entity back to DTO for response purposes
        const savedUomDto: CreateUomDto = this.uomAdapter.convertEntityToDto(savedUomEntity);

        // Generate success response
        const responseMessage = isUpdate ? 'UOM updated successfully' : 'UOM created successfully';
        const response = new CommonResponse(true, 1, responseMessage);
        console.log(response, 'Response Object');
        return response;
      } else {
        throw new Error('UOM saved, but issue while transforming into DTO.');
      }
    } catch (error) {
      console.error('Error in createUom:', error);
      return new CommonResponse(false, 11106, 'Error while saving UOM data.');
    }
  }




  async getAllUom(): Promise<CommonResponse> {
    try {
        const data = await this.uomRepo.find()
        return await new CommonResponse(true, 111, 'Data Retrieved successfully', data)
    } catch (error) {
        console.log(error)
    }
}
  
  async activateOrDeactivateUom(req: CreateUomDto): Promise<CommonResponse> {
    console.log(req,'---------unit req')
    try {
      const uomExists = await this.getUomById(req.uomId);
      if (uomExists) {
        if (!uomExists) {
          throw new CommonResponse(false, 10113, 'Someone updated the current uom information.Refresh and try again');
        } else {

          const uomStatus = await this.uomRepo.update(
            { uomId: req.uomId },
            { isActive: req.isActive, updatedUser: req.updatedUser });

          if (uomExists.isActive) {
            if (uomStatus.affected) {
              const ProfitResponse: CommonResponse = new CommonResponse(true, 10115, 'uom  is de-activated successfully');
              return ProfitResponse;
            } else {
              throw new CommonResponse(false, 10111, 'uom is already deactivated');
            }
          } else {
            if (uomStatus.affected) {
              const ProfitResponse: CommonResponse = new CommonResponse(true, 10114, 'uom is activated successfully');
              return ProfitResponse;
            } else {
              throw new CommonResponse(false, 10112, 'uom  is already  activated');
            }
          }
        }
      } else {
        throw new CommonResponse(false, 99998, 'No Records Found');
      }
    } catch (err) {
      return err;
    }
  }
  async getUomById(uomId: number): Promise<UomEntity> {
    const Response = await this.uomRepo.findOne({
      where: { uomId: uomId },
    });
    if (Response) {
      return Response;
    } else {
      return null;
    }
  }

}