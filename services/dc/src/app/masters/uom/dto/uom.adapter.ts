import { Injectable } from "@nestjs/common";
import { UomEntity,  } from "../entity/uom.entity";
import { CreateUomDto,  } from "./uom.dto";

@Injectable()
export class UomAdapter {
    public convertDtoToEntity(dto: CreateUomDto, isUpdate: boolean = false): UomEntity {
        const uom = new UomEntity();
        uom.uomId = dto.uomId;
        uom.uomName = dto.uomName;
        
        uom.createdAt = dto.createdAt;
        uom.createdUser = dto.createdUser;
        uom.isActive = dto.isActive == undefined ? true : dto.isActive;
        if (isUpdate) {
            uom.uomId = dto.uomId;
            uom.uomName = dto.uomName;
           
            uom.updatedUser = dto.updatedUser;
        } else {
            uom.isActive = true;
            uom.createdUser = dto.createdUser;
        }
        return uom;
    }
        public convertEntityToDto(entity: UomEntity): CreateUomDto {
        const dto = new CreateUomDto();
        dto.uomId = entity.uomId;
        dto.uomName = entity.uomName;
       
        dto.createdUser = entity.createdUser;
        dto.isActive = entity.isActive;
        dto.updatedUser = entity.updatedUser;
        dto.createdUser = entity.createdUser;
        return dto;
    }
}
