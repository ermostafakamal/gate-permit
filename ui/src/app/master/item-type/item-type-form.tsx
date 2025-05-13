import { Button, Card, Col, Form, Input, message, Row, Select } from 'antd';
import { CreateItemTypeDto } from 'libs/shared-models';
import { ItemTypeService } from 'libs/shared-services';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
const { Option } = Select;

export interface ItemTypeFormProps {
    warehouseData: CreateItemTypeDto;
    updateDetails: (warehouseData: CreateItemTypeDto) => void;
    isUpdate: boolean;
    closeForm: () => void;
}

const ItemTypeForm = (props:ItemTypeFormProps) => {
    const [unit, setUnit] = useState<any[]>([]);
    const [disable, setDisable] = useState<boolean>(false);
    const service = new ItemTypeService();
    
    const [form] = Form.useForm();
    let navigate = useNavigate()
    const authdata = JSON.parse(localStorage.getItem('authUser'))

    useEffect(() => {
        console.log(`This is Auth data: ${authdata}`);
        form.setFieldsValue({ createdUser: authdata?.user?.userName });
        
    }, [])

    const onReset = () => {
        form.resetFields();
    };


    const save = (warehouse: CreateItemTypeDto) => {
        service.createItemType(warehouse).then(res => {
            if (res.status) {
                onReset();
                message.success('Created Successfully')
                navigate('/itemType-grid')
            } else {
                console.log(res.internalMessage, "**********");
                message.error('ItemType already exist in this unit')
            }
        }).catch(err => {
            setDisable(false)
            message.error('')
        })
    }

    const saveData = (values: CreateItemTypeDto) => {
        setDisable(false)
        if (props.isUpdate) {
            props.updateDetails(values);
        } else {
            save(values);
            setDisable(false)

        }
    };

    return (
        <Card title={<span style={{ color: 'white' }}>ItemType Form</span>}
            style={{ textAlign: 'center' }} headStyle={{ backgroundColor: '#047595',color:'black', border: 0 }} extra={<Link to='/itemType-grid' >
            {props.isUpdate === false && (
                
                <span style={{ color: 'white' }} >
                    <Button className='panel_button' >Back </Button> 
                </span>
            )}
                </Link>} >
            <Form
                form={form}
                onFinish={saveData}
                layout='vertical'
                initialValues={props.warehouseData}
            >
                <Row gutter={24}>
                    <Col xs={{ span: 24 }} sm={{ span: 24 }} md={{ span: 5, offset: 1 }} lg={{ span: 5, offset: 1 }} xl={{ span: 5, offset: 1 }} style={{ margin: '1%' }}>
                    <Form.Item name="itemTypeId" style={{ display: "none" }}>
                    <Input hidden />
                    </Form.Item>
                        
                    </Col>
                    <Col xs={{ span: 24 }} sm={{ span: 24 }} md={{ span: 5, offset: 1 }} lg={{ span: 5, offset: 1 }} xl={{ span: 5, offset: 1 }} style={{ margin: '1%' }}>
                        <Form.Item name="itemTypeName" label="ItemType Name" rules={[
                            { required: true },
                        ]}>
                            <Input placeholder="Enter ItemType Name" />
                        </Form.Item>
                    </Col>

                    <Col xs={{ span: 24 }} sm={{ span: 24 }} md={{ span: 6 }} lg={{ span: 6 }} xl={{ span: 4 }} style={{ margin: '1%' }}
                    >
                        <Form.Item style={{ display: "none" }} name="createdUser"  >
                        </Form.Item>
                    </Col>
                </Row>
                <Button type="primary" htmlType="submit">
                    Submit
                </Button>
            </Form>
        </Card>
    );
};

export default ItemTypeForm;