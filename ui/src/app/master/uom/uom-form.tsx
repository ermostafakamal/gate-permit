import React, { useEffect, useState } from 'react';
import { Form, Input, Button, Select, Card, message, Col, Row, theme } from 'antd';
import { Link, useNavigate } from 'react-router-dom';
import { CreateUomDto, CreateWarehouseDto } from 'libs/shared-models';
import { WarehouseService, UnitService, UomService } from 'libs/shared-services';
const { Option } = Select;

export interface uomFormProps {
    uomData: CreateUomDto;
    updateDetails: (uomData: CreateUomDto) => void;
    isUpdate: boolean;
    closeForm: () => void;
}

const uomForm = (props:uomFormProps) => {
   
    const [disable, setDisable] = useState<boolean>(false);
    const service = new UomService();
    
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


    const save = (CreateUomDto: CreateUomDto) => {
        service.createUom(CreateUomDto).then(res => {
            if (res.status) {
                onReset();
                message.success('Created Successfully')
                navigate('/uom-grid')
            } else {
                console.log(res.internalMessage, "**********");
                message.error('Uom already exist in this unit')
            }
        }).catch(err => {
            setDisable(false)
            message.error('')
        })
    }

    const saveData = (values: CreateUomDto) => {
        setDisable(false)
        if (props.isUpdate) {
            props.updateDetails(values);
        } else {
            save(values);
            setDisable(false)

        }
    };

    return (
        <Card title={<span style={{ color: 'white' }}>UOM Form</span>}
            style={{ textAlign: 'center' }} headStyle={{ backgroundColor: '#047595',color:'black', border: 0 }} extra={<Link to='/uom-grid' >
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
                initialValues={props.uomData}
            >
                <Row gutter={24}>
                    <Col xs={{ span: 24 }} sm={{ span: 24 }} md={{ span: 5, offset: 1 }} lg={{ span: 5, offset: 1 }} xl={{ span: 5, offset: 1 }} style={{ margin: '1%' }}>
                    <Form.Item name="uomId" style={{ display: "none" }}>
                    <Input hidden />
                    </Form.Item>
                        
                    </Col>
                    <Col xs={{ span: 24 }} sm={{ span: 24 }} md={{ span: 5, offset: 1 }} lg={{ span: 5, offset: 1 }} xl={{ span: 5, offset: 1 }} style={{ margin: '1%' }}>
                        <Form.Item name="uomName" label="UOM Name" rules={[
                            { required: true },
                        ]}>
                            <Input placeholder="Enter UOM Name" />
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

export default uomForm;