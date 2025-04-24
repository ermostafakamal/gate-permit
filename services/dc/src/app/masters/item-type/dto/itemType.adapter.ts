import { Injectable } from "@nestjs/common";

import { ItemTypeEntity } from "../entity/itemType.entity";
import { CreateItemTypeDto } from "./itemType.dto";


@Injectable()
export class ItemTypeAdapter {
    public convertDtoToEntity(dto: CreateItemTypeDto, isUpdate: boolean = false): ItemTypeEntity {
        const itemType = new ItemTypeEntity();
        itemType.itemTypeId = dto.itemTypeId;
        itemType.itemTypeName = dto.itemTypeName;
        
        itemType.createdAt = dto.createdAt;
        itemType.createdUser = dto.createdUser;
        itemType.isActive = dto.isActive == undefined ? true : dto.isActive;
        if (isUpdate) {
            itemType.itemTypeId = dto.itemTypeId;
            itemType.itemTypeName = dto.itemTypeName;
            
            itemType.updatedUser = dto.updatedUser;
        } else {
            itemType.isActive = true;
            itemType.createdUser = dto.createdUser;
        }
        return itemType;
    }
        public convertEntityToDto(entity: ItemTypeEntity): CreateItemTypeDto {
        const dto = new CreateItemTypeDto();
        dto.itemTypeId = entity.itemTypeId;
        dto.itemTypeName = entity.itemTypeName;
        
        dto.createdUser = entity.createdUser;
        dto.isActive = entity.isActive;
        dto.updatedUser = entity.updatedUser;
        dto.createdUser = entity.createdUser;
        return dto;
    }
}
