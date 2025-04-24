import { Injectable } from "@nestjs/common";
import { CommonResponse } from "libs/shared-models/src/common";
import { ItemTypeAdapter } from "./dto/itemType.adapter";
import { CreateItemTypeDto } from "./dto/itemType.dto";

import { ItemTypeEntity } from "./entity/itemType.entity";
import { ItemTypeEntityRepository } from "./repository/itemType.repository";

@Injectable()
export class ItemTypeService {
  constructor(
    private itemTypeRepo: ItemTypeEntityRepository,
    private itemTypeAdapter: ItemTypeAdapter,

  ) { }
  
  

  async createItemType(itemTypeDto: CreateItemTypeDto, isUpdate: boolean): Promise<CommonResponse> {
    try {
      console.log('isUpdate============', isUpdate);

      // Convert DTO to Entity
      const convertedEntity: ItemTypeEntity = this.itemTypeAdapter.convertDtoToEntity(itemTypeDto, isUpdate);
      console.log(convertedEntity, 'Converted ItemType Entity');

      // Save the entity in the database
      const savedEntity: ItemTypeEntity = await this.itemTypeRepo.save(convertedEntity);
      console.log(savedEntity, 'Saved ItemType Entity');

      if (savedEntity) {
        // Convert saved entity back to DTO for response purposes
        const savedDto: CreateItemTypeDto = this.itemTypeAdapter.convertEntityToDto(savedEntity);

        // Generate success response
        const responseMessage = isUpdate ? 'ItemType updated successfully' : 'ItemType created successfully';
        const response = new CommonResponse(true, 1, responseMessage);
        console.log(response, 'Response Object');
        return response;
      } else {
        throw new Error('ItemType saved, but issue while transforming into DTO.');
      }
    } catch (error) {
      console.error('Error in createItemType:', error);
      return new CommonResponse(false, 11106, 'Error while saving ItemType data.');
    }
  }


  async getAllItemType(): Promise<CommonResponse> {
    try {
        const data = await this.itemTypeRepo.find()
        return await new CommonResponse(true, 111, 'Data Retrieved successfully', data)
    } catch (error) {
        console.log(error)
    }
}

  
  async activateOrDeactivateItemType(req: CreateItemTypeDto): Promise<CommonResponse> {
    console.log(req,'---------unit req')
    try {
      const warehouseExists = await this.getItemTypeById(req.itemTypeId);
      if (warehouseExists) {
        if (!warehouseExists) {
          throw new CommonResponse(false, 10113, 'Someone updated the current Warehouse information.Refresh and try again');
        } else {

          const warehouseStatus = await this.itemTypeRepo.update(
            { itemTypeId: req.itemTypeId },
            { isActive: req.isActive, updatedUser: req.updatedUser });

          if (warehouseExists.isActive) {
            if (warehouseStatus.affected) {
              const ProfitResponse: CommonResponse = new CommonResponse(true, 10115, 'warehouse  is de-activated successfully');
              return ProfitResponse;
            } else {
              throw new CommonResponse(false, 10111, 'warehouse is already deactivated');
            }
          } else {
            if (warehouseStatus.affected) {
              const ProfitResponse: CommonResponse = new CommonResponse(true, 10114, 'warehouse is activated successfully');
              return ProfitResponse;
            } else {
              throw new CommonResponse(false, 10112, 'warehouse  is already  activated');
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
  async getItemTypeById(itemTypeId: number): Promise<ItemTypeEntity> {
    const Response = await this.itemTypeRepo.findOne({
      where: { itemTypeId: itemTypeId },
    });
    if (Response) {
      return Response;
    } else {
      return null;
    }
  }

}