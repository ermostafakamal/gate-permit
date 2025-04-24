import { Body, Controller, Get, Post } from "@nestjs/common";
import { ApplicationExceptionHandler } from "libs/backend-utils/src/lib/libs/application-exception-handler";
import { CommonResponse } from "libs/shared-models/src/common";
import { ItemTypeService } from "./itemType.service";

@Controller("/itemType-controller")
export class ItemTypeController {
  constructor(
    private readonly service: ItemTypeService,
    private readonly applicationExceptionHandler: ApplicationExceptionHandler
  ) { }

  @Post('/createItemType')
  async createItemType(@Body() dto: any, isUpdate: boolean = false): Promise<CommonResponse> {
    try {
      return await this.service.createItemType(dto, false);
    } catch (error) {
      console.log(error, 'err')
      return this.applicationExceptionHandler.returnException(CommonResponse, error);
    }
  }

  @Post('/updateItemType')
  async updateItemType(@Body() dto: any): Promise<CommonResponse> {
    try {
      return await this.service.createItemType(dto, true);
    } catch (error) {
      console.log(error, 'err')
      return this.applicationExceptionHandler.returnException(CommonResponse, error);
    }
  }

  @Get('/getAllItemType')
  async getAllItemType(): Promise<CommonResponse> {
    try {
      return await this.service.getAllItemType();
    } catch (error) {
      console.log(error, 'err')
      return this.applicationExceptionHandler.returnException(CommonResponse, error);
    }
  }
 
  @Post('/activateOrDeactivateItemType')
  async activateOrDeactivateItemType( @Body()request:any ): Promise<CommonResponse> {
    try {
      return await this.service.activateOrDeactivateItemType(request);
    } catch (error) {
      return this.applicationExceptionHandler.returnException(CommonResponse, error);
    }
  }
}