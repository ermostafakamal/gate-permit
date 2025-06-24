import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DepartmentEntity } from './entity/department.entity';
import { DepartmentDto } from './dto/department.dto';
import { DepartmentAdapter } from './adapter/department-adapter';
import { DepartmentRepository } from './repo/department-repo';
import { CommonResponse } from 'libs/shared-models/src/common';
import { SectionsEntity } from './entity/section.entity';
import { DepartmentIdReq } from 'libs/shared-models';

@Injectable()
export class DepartmentService {
 

  constructor(
    // @InjectRepository(DepartmentEntity)
    private repository: DepartmentRepository,
    private adapter: DepartmentAdapter
  ) { }


  async createDepartment(createDto: DepartmentDto):Promise<any> {
    const save=this.adapter.convertDtoToEntity(createDto);
    let internalMessage: string;
    if (createDto.Id) {
     internalMessage = "Updated Successfully"
      const findRecord = await this.repository.findOne({ where: { id: createDto.Id } });
      if (findRecord.versionFlag !== createDto.versionFlag) {}
    } else {
    internalMessage = "Created Successfully"
    }
    const savedData = await this.repository.save(save);
    return { data: savedData, message: internalMessage }
  }

  async getAllDepartments(): Promise<CommonResponse> {
    const data = await this.repository.find();
    if (data.length > 0) {
      return new CommonResponse(true , 3344,'data retrieve successfully',data)
    }else{
      return new CommonResponse(false , 33,'something went to wrong')
    }
  }
  // async getAllSectionsForDrop():Promise<CommonResponse>{
  //   const sectionsData = await projectPlanningDataSource.getRepository(SectionsEntity).query(``)
  // }

  async getAllSectionsForDrop(Req: DepartmentIdReq): Promise<CommonResponse> {
    // console.log(Req,'-------------------')
    try {
      let query = `SELECT DISTINCT department_id,section_id, section_name AS section
      FROM shahi_sections WHERE department_id > 0`;
  
      if (Req.departmentId) {
        query += ` AND department_id = '${Req.departmentId}'`; 
      }
      const Sections = await this.repository.query(query);
      return new CommonResponse(true, 11, 'Data retrieved', Sections);
    } catch (err) {
      throw err;
    }
  }

 async getAllDepartmentDropDownByunit(req:any) : Promise<any>{
    const query = ` SELECT d.id AS id,d.department_name AS departmentName,d.unit_id As unitId,u.unit_name AS unitName FROM shahi_department d
            LEFT JOIN shahi_units u ON u.id = d.unit_id WHERE d.unit_id = '${req.unitId}'`;
        const usersData = await this.repository.query(query);
        return usersData;
  }


}