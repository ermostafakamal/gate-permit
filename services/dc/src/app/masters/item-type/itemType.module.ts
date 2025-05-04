import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ApplicationExceptionHandler } from "libs/backend-utils/src/lib/libs/application-exception-handler";
import { ItemTypeAdapter } from "./dto/itemType.adapter";
import { ItemTypeController } from "./itemType.controller";
import { ItemTypeService } from "./itemType.service";
import { ItemTypeEntityRepository } from "./repository/itemType.repository";
import { ItemTypeEntity } from "./entity/itemType.entity";

@Module({
    imports: [TypeOrmModule.forFeature([
      ItemTypeEntity
    ])],
    controllers: [ItemTypeController],
    providers: [ItemTypeService,ItemTypeAdapter,ItemTypeEntityRepository,ApplicationExceptionHandler],
    exports: [ItemTypeService],
  })
  export class ItemTypeModule {}