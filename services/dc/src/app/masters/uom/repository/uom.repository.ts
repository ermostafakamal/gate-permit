import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { UomEntity, } from '../entity/uom.entity';

@Injectable()
export class UomEntityRepository extends Repository<UomEntity>{
    constructor(private dataSource: DataSource) {
        super(UomEntity, dataSource.createEntityManager());
    }  
}