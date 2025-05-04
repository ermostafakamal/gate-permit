import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ApplicationExceptionHandler } from "libs/backend-utils/src/lib/libs/application-exception-handler";
import { UomAdapter } from "./dto/uom.adapter";
import { UomEntityRepository } from "./repository/uom.repository";
import { UomController } from "./uom.controller";
import { UomService } from "./uom.service";
import { UomEntity } from "./entity/uom.entity";

@Module({
    imports: [TypeOrmModule.forFeature([
      UomEntity
    ])],
    controllers: [UomController],
    providers: [UomService,UomAdapter,UomEntityRepository,ApplicationExceptionHandler],
    exports: [UomService],
  })
  export class UomModule {}