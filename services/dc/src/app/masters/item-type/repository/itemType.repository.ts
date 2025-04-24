import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { ItemTypeEntity } from '../entity/itemType.entity';


@Injectable()
export class ItemTypeEntityRepository extends Repository<ItemTypeEntity>{
    constructor(private dataSource: DataSource) {
        super(ItemTypeEntity, dataSource.createEntityManager());
    }  
}