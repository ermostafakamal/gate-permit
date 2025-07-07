import {
  EditOutlined,
  LockOutlined,
  MinusCircleOutlined,
  UploadOutlined
} from '@ant-design/icons';
import {
  Button,
  Card,
  Col,
  DatePicker,
  Descriptions,
  Divider,
  Form,
  Input,
  Popconfirm,
  Radio,
  RadioChangeEvent,
  Row,
  Select,
  Tag,
  Tooltip,
  Upload,
  message
} from 'antd';
import Table, { ColumnProps } from 'antd/es/table';
import dayjs from 'dayjs';
import {
  AcceptableEnum,
  ApprovalIdReq,
  AssignReq,
  DcEmailModel,
  DcReq,
  StatusEnum,
  ToAddressReq,
  itemCode
} from 'libs/shared-models';
import {
  AddressService,
  ApprovalUserService,
  DcService,
  DepartmentService,
  EmailService,
  EmployeeService,
  ItemService,
  SupplierService,
  UnitService,
  UomService,
  WarehouseService,
} from 'libs/shared-services';
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import BGlogo from '../../../../ui/src/app/common/iam-client-react/login-component-images/SBG-Logo.png';

const { Option } = Select;

export interface DCFormProps {
  data: any;
  updateDetails: (data: any) => void;
  isUpdate: boolean;
  closeForm: () => void;
}

const DCForm = (props: DCFormProps) => {
  const warehouseService = new WarehouseService();
  const unitService = new UnitService();
  const supplierService = new SupplierService();
  const approvedService = new ApprovalUserService();
  const departmentService = new DepartmentService();
  const addressService = new AddressService();
  const employeeService = new EmployeeService();
  const dcService = new DcService();
  const [units, setUnits] = useState<any>([]);
  const [deps, setDeps] = useState<any>([]);
  const [suppliers, setSuppliers] = useState<any>([]);
  const [buyers, setBuyers] = useState<any>([]);
  const [warehouses, setWarehouses] = useState<any>([]);
  const [radioValue, setRadioValue] = useState('unit');
  const [returnaValue, setReturnaValue] = useState('N');
  const [approval, setApproval] = useState<any>([]);
  const [addressData, setAddressData] = useState<any>([]);
  const [toAddressData, setToAddressData] = useState<any>([]);
  const authdata = JSON.parse(localStorage.getItem('authUser'));
  const [loading, setLoading] = useState<boolean>(false);
  const [itemFiledList, setItemFieldList] = useState<any>([]);
  const [btnType, setBtnType] = useState<any>('Add');
  const [itemTableData, setItemTableData] = useState<any[]>([]);
  const [defaultItemFormData, setDefaultItemFormData] = useState<any>(undefined);
  const [itemIndexVal, setItemIndexVal] = useState<any>(0);
  const [itemTableVisible, setItemTableVisible] = useState<boolean>(false);
  const [employee, setEmployee] = useState<any>([]);
  const [toEmployee, setToEmployee] = useState<any>([]);
  const [responseData, setResponseData] = useState<any>([]);
  const itemService = new ItemService();
  const [form] = Form.useForm();
  const [itemForm] = Form.useForm();
  const [page, setPage] = React.useState(1);
  const [itemData, setItemData] = useState<any[]>([]);
  const [selectedItem, setSelectedItem] = useState(null);
  const [isPopupVisible, setIsPopupVisible] = useState(false);
  const [loadingWarehouses, setLoadingWarehouses] = useState(true);
  const { TextArea } = Input;
  const [manualEntry, setManualEntry] = useState(true);
  const [addVisible, setAddVisible] = useState(true);
  const [totalQty, setTotalQty] = useState(Number);
  const [isReturnable, setIsReturnable] = useState(false);
  const [uomData, setUomData] = useState<any>([])
  const uomService = new UomService()
  const [fileList, setFileList] = useState<any[]>([]);
  const mailService = new EmailService();
  

  const approvalService = new ApprovalUserService();
 const [user, setUser] = useState<any>([]);
 useEffect(() => {
   
    getAllApprovalUser();
    
  }, []);

 const getAllApprovalUser = () => {
    approvalService.getAllApprovalUser().then((res: any) => {
      if (res.status) {
        setUser(res.data);
      }
    });
  };
  const getAllApprovalIdUser = () => {
    const req = new ApprovalIdReq();
    req.approvedUserId = form.getFieldValue('assignBy');
    console.log(req);
    approvalService.getAllApprovalIdUser(req).then((res: any) => {
      if (res.status) {
        form.setFieldValue('emailId', res.data[0]?.emailId);
      }
    });
  };


  
  const handleRemove = (file) => {
    setFileList((prevList) => prevList.filter((item) => item.uid !== file.uid));
  };
  const handleUploadChange = (info: any) => {
    if (info.fileList.length > 0) {
        setFileList(info.fileList);
    }
};
console.log(fileList,"fileList")

  
  const toggleManualEntry = (value) => {
    setManualEntry(value === 'manual');
    // Reset form values when switching between manual and automatic entry
    itemForm.resetFields();
  };

  const navigate = useNavigate();
  let tableData: any[] = [];


  console.log(JSON.parse(localStorage.getItem('user')), 'pppppppp');
  console.log(authdata, 'authdata');

  useEffect(() => {
    // getWarehouses();
    getUnits();
    getSuppliers();
    getDeps();
    getApprovedUsers();
    getAllAddressByUnit();
    getAllItems();
    getAllEmployees();
    form.setFieldsValue({ fromUnitId: authdata?.user?.unit });
    form.setFieldsValue({ createdUser: authdata?.user?.userName });
    form.setFieldsValue({ requestedBy: authdata?.user?.employeeId });
    form.setFieldsValue({ departmentId: authdata?.user?.department });
  }, []);
  useEffect(() => {
    getGatePassData();
    getAllUom()
  }, []);


  const getAllUom = () => {
    uomService.getAllUom().then(res => {
      if (res) {
        setUomData(res.data)
      }

    })

  }
  const getGatePassData = () => {
    const unitValue = authdata?.user?.unitId;
    const req = { unitId: unitValue };
    dcService.getAllGatePass(req).then((res: any) => {
      if (res.status) {
        setResponseData(res.data);
      }
    });
  };
  useEffect(() => {
    getWarehouses();
  }, []);

  const getWarehouses = async () => {
    try {
      const unitValue = authdata?.user?.unitId;
      const req = { unitId: unitValue };
      const res = await warehouseService.getAllWarehousesByUnit(req);
      const activeWarehouses = res.data.filter(
        (warehouse) => warehouse.isActive === true
      );
      form.setFieldsValue({ warehouseId: activeWarehouses[0]?.warehouseId });
      setWarehouses(activeWarehouses);
      setLoadingWarehouses(false);
    } catch (error) {
      message.error('Something went wrong');
      setLoadingWarehouses(false);
    }
  };

  useEffect(() => {
    const addresserNameId = form.getFieldValue('addresserNameId');
    const toDepartmentId = form.getFieldValue('toDepartmentId');

    if (addresserNameId) {
      // getAllToEmployees();
    }
  }, [
    form.getFieldValue('addresserNameId'),
    form.getFieldValue('toDepartmentId'),
  ]);

  const getUnits = () => {
    unitService
      .getAllUnits()
      .then((res) => {
        if (res) {
          setUnits(res.data);
        }
      })
      .catch((err) => {
        message.error('Something went wrong');
      });
  };
  const getAllAddressByUnit = () => {
    const unitValue = authdata?.user?.unitId;
    const req = { unitId: unitValue };
    addressService
      .getAllAddressByUnit(req)
      .then((res) => {
        if (res) {
          setAddressData(res.data);
        }
      })
      .catch((err) => {
        message.error('Something went wrong');
      });
  };
  
  const getAllItems = () => {
    itemService.getAllItems().then((res) => {
      if (res) {
        const activeItems = res.data.filter((item) => item.isActive === true);
        setWarehouses(activeItems);
        setItemData(res.data);
      }
    });
  };
  const getAllItemsByCode = () => {
    const req = new itemCode();
    req.itemCode = itemForm.getFieldValue('itemCode');
    itemService.getAllItemsByCode(req).then((res) => {
      if (res) {
        // setItemData(res.data);
        itemForm.setFieldValue('itemName', res.data[0].itemName);
        itemForm.setFieldValue('description', res.data[0].description);
        itemForm.setFieldValue('uom', res.data[0].uom);
        itemForm.setFieldValue('itemType', res.data[0].itemType);
      }
    });
  };

  const getAllToAddressByUnit = async (radioValue) => {
    const req = new ToAddressReq();
    req.addresser = radioValue;
    req.addresserNameId = form.getFieldValue('addresserNameId');
    addressService
      .getAllToAddressByUnit(req)
      .then((res) => {
        console.log(res);
        if (res) {
          const activeToAddress = res.data.filter(
            (address) => address.isActive === 1
          );
          setToAddressData(activeToAddress);
        }
      })
      .catch((err) => {
        message.error('Something went wrong');
      });
  };

  const getSuppliers = () => {
    supplierService
      .getAllSuppliers()
      .then((res) => {
        if (res) {
          const activeSuppliers = res.data.filter(
            (suppliers) =>
              suppliers.isActive === true && suppliers.type === 'SUPPLIER'
          );
          setSuppliers(activeSuppliers);
          const activeBuyers = res.data.filter(
            (buyer) => buyer.isActive === true && buyer.type === 'BUYER'
          );
          setBuyers(activeBuyers);
        }
      })
      .catch((err) => {
        message.error('Something went wrong');
      });
  };

  const getAllEmployees = () => {
    const unitValue = authdata?.user?.unitId;
    const req = { unitId: unitValue };
    employeeService
      .getAllEmployeesByUnit(req)
      .then((res) => {
        if (res) {
          // const activeSuppliers = res.data.filter(suppliers => suppliers.isActive === true);
          setEmployee(res.data);
        }
      })
      .catch((err) => {
        message.error('Something went wrong');
      });
  };

  const getDeps = () => {
    departmentService.getAllDepartments().then((res) => {
      if (res) {
        setDeps(res.data);
      }
    });
  };

  const getApprovedUsers = () => {
    approvedService.getAllApprovalUser().then((res) => {
      if (res) {
        setApproval(res.data);
      }
    });
  };

  const radioOnChange = (e: RadioChangeEvent) => {
    setRadioValue(e.target.value);
  };

  const returnOnChange = (e: RadioChangeEvent) => {
    setReturnaValue(e.target.value);
  };

  const setEditForm = (rowData: any, index: any) => {
    setDefaultItemFormData(rowData);
    setItemIndexVal(index);
    setBtnType('Update');
  };

  const deleteData = (index: any, val) => {
    tableData = [...itemTableData];
    setTotalQty(Number(totalQty) - Number(val.qty));
    tableData.splice(index, 1);
    setItemTableData(tableData);
    if (tableData.length == 0) {
      setItemTableVisible(false);
    }
  };

  const handleDCTypeChange = (value) => {
    setIsReturnable(value === 'returnable'); // Set state to true if returnable is selected
  };

  const disabledDate = (current) => current && current < dayjs().startOf('day');

  useEffect(() => {
    if (defaultItemFormData) {
      itemForm.setFieldsValue({
        itemId: defaultItemFormData.itemId,
        itemCode: defaultItemFormData.itemCode,
        itemName: defaultItemFormData.itemName,
        description: defaultItemFormData.description,
        uom: defaultItemFormData.uom,
        qty: defaultItemFormData.qty,
        rate: defaultItemFormData.rate,
        amount: defaultItemFormData.amount,
        itemType: defaultItemFormData.itemType,
        poNumber: defaultItemFormData.poNumber,
        color: defaultItemFormData.color,
        style: defaultItemFormData.style,
        pieces: defaultItemFormData.pieces,
      });
    }
  }, [defaultItemFormData]);

  const userData = '10';
  const parsedUserData = JSON.parse(userData);
  const buyerTeam = 'EDDIE BAUER';

  const columns: ColumnProps<any>[] = [
    {
      title: 'S No',
      key: 'sno',
      // width: '70px',
      responsive: ['sm'],
      render: (text, object, index) => (page - 1) * 10 + (index + 1),
    },
    {
      title: 'Item Code',
      dataIndex: 'itemCode',
    },
    {
      title: 'Item Name',
      dataIndex: 'itemName',
    },
    {
      title: 'Item Type',
      dataIndex: 'itemType',
    },
    {
      title: 'Description',
      dataIndex: 'description',
      render: (text, record) => {
        return <>{record.description ? record.description : '-'}</>;
      },
    },

    {
      title: 'UOM',
      dataIndex: 'uom',
      render: (text, record) => {
        return <>{record.uom ? record.uom : '-'}</>;
      },
    },
    {
      title: 'Qty',
      dataIndex: 'qty',
      render: (text, record) => {
        return <>{record.qty ? record.qty : '-'}</>;
      },
    },
    {
      title: 'Reference Number (PO /SO)',
      dataIndex: 'poNumber',
      render: (text, record) => {
        return <>{record.poNumber ? record.poNumber : '-'}</>;
      },
    },
   
    

    {
      title: 'Action',
      dataIndex: 'action',
      render: (text: any, rowData: any, index: any) => (
        <span>
          <Tooltip placement="top" title="Edit">
            <Tag>
              {/* <Popconfirm title='Sure to Edit?' onConfirm={e =>{setEditForm(rowData,index);}}> */}

              <EditOutlined
                className={'editSamplTypeIcon'}
                type="edit"
                onClick={() => {
                  setEditForm(rowData, index);
                }}
                style={{ color: '#1890ff', fontSize: '14px' }}
              />
              {/* </Popconfirm> */}
            </Tag>
          </Tooltip>
          <Divider type="vertical" />

          <Tooltip placement="top" title="delete">
            <Tag>
              <Popconfirm
                title="Sure to delete?"
                onConfirm={(e) => {
                  deleteData(index, rowData);
                }}
              >
                <MinusCircleOutlined
                  style={{ color: '#1890ff', fontSize: '14px' }}
                />
              </Popconfirm>
            </Tag>
          </Tooltip>
        </span>
      ),
    },
  ];

  const onItemAdd = (values) => {
    itemForm
      .validateFields()
      .then(() => {
        // setTotalQty(totalQty +  Number(values.qty))
        let tableData = [...itemTableData];
        const newQty = Number(values.qty) || 0;

        if (itemIndexVal !== undefined) {
          itemTableData[itemIndexVal] = values;
          tableData = [...itemTableData];
          setItemIndexVal(itemIndexVal + 1);

          const oldQty = Number(tableData[itemIndexVal].qty) || 0;
          setTotalQty((prevTotalQty) => prevTotalQty - oldQty + newQty);
          tableData[itemIndexVal] = values;
        } else {
          setTotalQty((prevTotalQty) => prevTotalQty + newQty);
          tableData.push(values);
          // tableData = [...itemTableData, values]
        }
        const sumOfAmounts = tableData.reduce((sum, item) => {
          // Assuming 'amount' is the field name
          const amount = parseFloat(item.amount) || 0;
          return sum + amount;
        }, 0);
        form.setFieldsValue({
          value: isNaN(Number(sumOfAmounts)) ? 0 : Number(sumOfAmounts),
        });
        setItemTableData(tableData);
        itemForm.resetFields();
        setItemTableVisible(true);
        setBtnType('Add');
        setItemIndexVal(undefined);
      })
      .catch(() => {
        message.error('Please fill all required fields');
      });
  };

  // const calculateAmount = () => {
  //     const qty = itemForm.getFieldValue('qty');
  //     const trim = itemForm.getFieldValue('itemType')

  //       if(trim != 'trim'){
  //         const currentTotalQty = itemTableData.reduce((sum, item) => sum + (Number(item.qty) || 0), 0);
  //     const existingItemQty = itemIndexVal !== undefined && itemIndexVal < itemTableData.length
  //         ? (Number(itemTableData[itemIndexVal].qty) || 0)
  //         : 0;
  //     const newTotalQty = currentTotalQty + Number(qty) - existingItemQty;

  //         if(Number(qty) > 50 || newTotalQty  > 50) {
  //             setAddVisible(true)
  //             return message.info('Qty will not exceed 50')
  //         }
  //       }
  //             const rate = itemForm.getFieldValue('rate');
  //             const amount = (qty * rate).toString();
  //             setAddVisible(false)
  //             itemForm.setFieldsValue({
  //                 amount: isNaN(Number(amount)) ? 0 : Number(amount),
  //             });

  // };

  const calculateAmount = () => {
    const qty = Number(itemForm.getFieldValue('qty')) || 0;
    const trim = itemForm.getFieldValue('itemType');
    const rate = Number(itemForm.getFieldValue('rate')) || 0;

    if (trim !== 'trim') {
      const currentTotalQty = itemTableData.reduce((sum, item, index) => {
        if (index !== itemIndexVal) {
          return sum + (Number(item.qty) || 0);
        }
        return sum;
      }, 0);
      const newTotalQty = currentTotalQty + qty;

      // if (qty > 50 || newTotalQty > 50) {
      //   setAddVisible(true);
      //   return message.info('Qty will not exceed 50');
      // }
    }

    const amount = (qty * rate).toFixed(2);
    setAddVisible(false);
    itemForm.setFieldsValue({
      amount: Number(amount) || 0,
    });
  };
  const onSubmit = () => {
    // console.log(form.getFieldValue('buyerTeam'))
    form
      .validateFields()
      .then(() => {
        const value = form.getFieldValue('value');
        if (parseFloat(value) <= 50000) {
          const req = new DcReq(
           authdata?.user?.unitId,
            form.getFieldValue('warehouseId'),
            authdata?.user?.departmentId,
            form.getFieldValue('poNo'),
            form.getFieldValue('modeOfTransport'),
            form.getFieldValue('toAddresser'),
            form.getFieldValue('addresserNameId'),
            form.getFieldValue('weight'),
            form.getFieldValue('vehicleNo'),
            form.getFieldValue('returnable'),
            form.getFieldValue('purpose'),
            form.getFieldValue('value'),
            StatusEnum.SECOND_LEVEL_APPROVAL_PENDING,
            form.getFieldValue('requestedBy'),
            form.getFieldValue('remarks'),
            form.getFieldValue('createdUser'),
            itemTableData,
            '',
            AcceptableEnum.YES,
            form.getFieldValue('assignBy'),
            form.getFieldValue('attentionPerson'),
            form.getFieldValue('toDepartmentId'),
            form.getFieldValue('buyerTeam'),
            form.getFieldValue('dcType'),
            form.getFieldValue('expectedReturnDate'),
            form.getFieldValue('challanaNo'),
            form.getFieldValue('expectedArrivalDate'),
            form.getFieldValue('receiversCellNo'),
           '',
           '',
           '',
           form.getFieldValue('emailId')
            
          );
          dcService.createDc(req).then((res) => {
            if (res.status) {
              if (fileList.length > 0) {
                const formData = new FormData();
               
                formData.append('id', res.data.dcId);
                fileList.forEach((file) => {
                    formData.append('file', file.originFileObj);
                });
                dcService.imageUpload(formData).then((res) => {
                    if (res.status) {
                        message.success(res.internalMessage)
                    }
                })
            }
            sendDcMailForGatePass(res.data)
              navigate('/dc-view');
              message.success(res.internalMessage);
              getGatePassData();
              
            } else {
              message.error(res.internalMessage);
            }
          });
        } else {
          message.error(
            `DC is can't be created because DC value more then 50,000`
          );
        }
      })
      .catch(() => {
        message.error('Please fill all fields');
      });
  };


 let mailerSent = false;
  async function sendDcMailForGatePass(value:any) {
    
    const dcDetails = new DcEmailModel();
    dcDetails.dcNo =value.dcNumber;
    const dcNo =value.dcNumber;
    const dcId = value.dcId;
    const createdUser =value.createdUser
    const unit = units.find(u=> u.id = value.fromUnitId)
    const formUnit = unit ? unit.unitName : value.fromUnitId;
    
  const toAddress =value.toAddresser
    dcDetails.to = form.getFieldValue('emailId');
    // dcDetails.to = 'kushal.siddegowda@shahi.co.in'
   const tableRows = value.dcItemDetails
  .map((item, index) => {
    return `
      <tr>
        <td style="border: 1px solid black; padding: 8px; text-align: center;">${index + 1}</td>
        <td style="border: 1px solid black; padding: 8px;">${item.itemCode || 'N/A'}</td>
        <td style="border: 1px solid black; padding: 8px;">${item.itemName || 'N/A'}</td>
        <td style="border: 1px solid black; padding: 8px;">${item.itemType || 'N/A'}</td>
        <td style="border: 1px solid black; padding: 8px;">${item.description || 'N/A'}</td>
        <td style="border: 1px solid black; padding: 8px;">${item.uom || 'N/A'}</td>
        <td style="border: 1px solid black; padding: 8px; text-align: right;">${item.qty || 0}</td>
        <td style="border: 1px solid black; padding: 8px;">${item.poNumber || 'N/A'}</td>
      </tr>
    `;
  })
  .join('');

    dcDetails.html = `
        <html>
        <head>
          <meta charset="UTF-8" />
          <style>
            #acceptDcLink {
                  display: inline-block;
                  padding: 10px 20px;
                  background-color: #28a745;
                  color: #fff;
                  text-decoration: none;
                  border-radius: 5px;
                  margin-top: 10px;
                  transition: background-color 0.3s ease, color 0.3s ease;
                  cursor: pointer;
              }
      
              #acceptDcLink.accepted {
                  background-color: #6c757d;
                  cursor: not-allowed;
              }
      
              #acceptDcLink:hover {
                  background-color: #218838;
                  color: #fff;
              }
          </style>
        </head>
        <body>
          <p>Dear team,</p>
          <p>Please find the Gate Pass details below:</p>
          <p>DC NO: ${dcNo}</p>
          <p>
            Some items moved from Address: ${formUnit} to
            Address: ${formUnit}
          </p>
          <p>DC created user name : ${createdUser}</p>
          <p>Purpose of this DC : ${form.getFieldValue('purpose')|| 'Null'}</p>
          <p>Items List:</p>
     <table style="border-collapse: collapse; width: 100%; margin: 20px 0; border: 1px solid black;">
  <thead>
    <tr>
      <th style="border: 1px solid black; padding: 8px; text-align: center;">S No</th>
      <th style="border: 1px solid black; padding: 8px; text-align: center;">Item Code</th>
      <th style="border: 1px solid black; padding: 8px; text-align: center;">Item Name</th>
      <th style="border: 1px solid black; padding: 8px; text-align: center;">Item Type</th>
      <th style="border: 1px solid black; padding: 8px; text-align: center;">Description</th>
      <th style="border: 1px solid black; padding: 8px; text-align: center;">UOM</th>
      <th style="border: 1px solid black; padding: 8px; text-align: center;">Qty</th>
      <th style="border: 1px solid black; padding: 8px; text-align: center;">Reference Number (PO / SO)</th>
    </tr>
  </thead>
  <tbody>
    ${tableRows}
  </tbody>
</table>

          <p>Please click the link below for details:</p>
          <input type="hidden" id="assignBy" value=${form.getFieldValue(
      'assignBy'
    )} /> 
          <input type="hidden" id="dcId" value=${dcId} />
      
          <a
            href="https://gatepermit.bgc-bd.com/#/dc-email-detail-view/${dcId}"
            style="
              display: inline-block;
              padding: 10px 20px;
              background-color: #007bff;
              color: #fff;
              text-decoration: none;
              border-radius: 5px;
            "
            >View Details of GatePass</a
          >
          <a
          href="https://gatepermit.bgc-bd.com/#/dc-email/${dcId}"
          style="
            display: inline-block;
            padding: 10px 20px;
            background-color: #108f1a;
            color: #fff;
            text-decoration: none;
            border-radius: 5px;
          "
          >Accept Gate Pass</a
        >
        <a
          href="https://gatepermit.bgc-bd.com/#/dc-reject-mail/${dcId}"
          style="
            display: inline-block;
            padding: 10px 20px;
            background-color: #ff001e;
            color: #fff;
            text-decoration: none;
            border-radius: 5px;
          "
          >Reject Gate Pass</a
        >
        </body>
      </html>
      `;
    dcDetails.subject = 'Gate Pass : ' + dcNo;
    const res = await mailService.sendDcMail(dcDetails);
    console.log(res);
    if (res.status == 201) {
      if (res.data.status) {
        message.success('Mail sent successfully');
        mailerSent = true;
      } else {
        message.success('Mail sent successfully');
      }
    } else {
      message.success('Mail  sent successfully');
    }
  }
  
  const onReset = () => {
    setItemTableVisible(false);
    itemForm.resetFields();
    form.resetFields();
    setItemTableData([]);
    setItemTableVisible(false);
    setItemFieldList([]);
  };

  return (
    <>
    <Card
  title={
    <div style={{ display: 'flex', alignItems: 'center', width: '100%' }}>
       <span>
      <Button onClick={() => navigate('/dc-view')}>Back</Button>
      </span>
      <span style={{ color: 'white', flex: 1, textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <LockOutlined style={{ fontSize: '24px', color: 'white', marginRight: '8px' }} />
        Gate Pass Form
      </span>
      
    
  
      <img
        src={BGlogo}
        alt="Logo"
        style={{
          width: 'auto',       // Keeps the aspect ratio
          height: '100px',      // Ensures consistent height for the logo
          marginLeft: 'auto',  // Pushes the image to the far right
        }}
      />
    </div>
  }
  style={{ textAlign: 'center' }}
  headStyle={{ 
    backgroundColor: '#047595', 
    color: 'black',
     border: 0 }}
 
>


        <Form
          form={form}
          layout="vertical"
          style={{ width: '100%', margin: '0px auto 0px auto' }}
          initialValues={{
            buyerTeam: buyerTeam,
            ...props.data,
          }}
        >
          <Row
            gutter={24}
            style={{ width: '100%', justifyContent: 'space-around' }}
          >
            <Col xs={24} sm={12} md={8} lg={8} xl={8}>
              <Form.Item
                style={{ display: 'none' }}
                name="createdUser"
              ></Form.Item>
              <Form.Item
                name="dcType"
                label="Gate Pass Type"
                rules={[{ required: true, message: 'Please Select Gate Pass Type' }]}
              >
                <Select
                  showSearch
                  placeholder="Select Gate Pass Type"
                  // optionFilterProp="children"
                  allowClear
                  onChange={handleDCTypeChange}
                >
                  <Option value="returnable">{'Returnable'}</Option>
                  <Option value="nonReturnable">{'Non-Returnable'}</Option>
                </Select>
              </Form.Item>
            </Col>
            {isReturnable && (
              <Col xs={24} sm={12} md={8} lg={8} xl={8}>
                <Form.Item
                  name="expectedReturnDate"
                  label="Expected Return Date"
                  rules={[{ required: true, message: 'Please select the expected return date' }]}
                >
                  <DatePicker
                    format="YYYY-MM-DD"
                    disabledDate={disabledDate} // Disable past dates
                    placeholder="Select Return Date"
                    style={{ width: '100%' }}
                  />
                </Form.Item>
              </Col>
            )}
            {!isReturnable && (
              <Col xs={24} sm={12} md={8} lg={8} xl={8}>
                <Form.Item
                  name="expectedArrivalDate"
                  label="Expected Arrival Date"
                  rules={[{ required: true, message: 'Please select the expected Arrival date' }]}
                >
                  <DatePicker
                    format="YYYY-MM-DD"
                    disabledDate={disabledDate} // Disable past dates
                    placeholder="Select Arrival Date"
                    style={{ width: '100%' }}
                  />
                </Form.Item>
              </Col>
            )}
            <Col xs={24} sm={12} md={8} lg={8} xl={8}></Col></Row>
          <Row><Col xs={24} sm={12} md={8} lg={8} xl={8}><h3 style={{ color: '#6b54bf', fontSize: '15px', textAlign: 'left' }}>Sender Details</h3></Col>
            <Col xs={24} sm={12} md={8} lg={8} xl={8}></Col>
            <Col xs={24} sm={12} md={8} lg={8} xl={8}></Col>
          </Row>

          <Row gutter={24}>

            <Col xs={24} sm={12} md={8} lg={8} xl={8}>
              <Form.Item
                name="fromUnitId"
                label="From Unit"
                rules={[{ required: true }]}
              >
                <Select
                  showSearch
                  placeholder="Select Unit "
                  optionFilterProp="children"
                  allowClear
                  disabled
                // onChange={getWarehouses}
                >
                  {addressData?.map((unit) => {
                    return (
                      <Option
                        key={unit.addresser_name_id}
                        value={unit.addresser_name_id}
                      >
                        {unit.addresserName}
                      </Option>
                    );
                  })}
                </Select>
              </Form.Item>

              {/* <Form.Item name="poNo" label="PO Number">
                                <Input placeholder="Enter PO Number" />
                            </Form.Item>
                            <Form.Item name="modeOfTransport" label="Mode of Transport">
                                <Input placeholder="Enter Mode of Transport" />
                            </Form.Item> */}
            </Col>
            <Col xs={24} sm={12} md={8} lg={8} xl={8}>
              <Form.Item
                name="departmentId"
                label="From Department"
                rules={[{ required: true }]}
              >
                <Select
                  showSearch
                  placeholder="Select Dept "
                  optionFilterProp="children"
                  allowClear
                >
                  {deps?.map((dep) => {
                    return (
                      <Option key={dep.id} value={dep.id}>
                        {dep.departmentName}
                      </Option>
                    );
                  })}
                </Select>
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={8} lg={8} xl={8}>
              <Form.Item
                name="warehouseId"
                label="From Storage Location /Warehouse"
                rules={[{ required: true }]}
              >
                <Select
                  showSearch
                  placeholder="Select Warehouse"
                  optionFilterProp="children"
                  allowClear
                  loading={loadingWarehouses}
                >
                  {warehouses?.map((wh) => {
                    return (
                      <Option key={wh.warehouseId} value={wh.warehouseId}>
                        {wh.warehouseName}
                      </Option>
                    );
                  })}
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={24} align="middle">
            <Col xs={24} sm={12} md={8} lg={8} xl={12}>
              <h3 style={{ color: '#6b54bf', fontSize: '15px', textAlign: 'left' }}>Receiver Details</h3>
            </Col>
            <Col xs={24} sm={12} md={16} lg={16} xl={3}>
              <h4 style={{ color: '#6b54bf', fontSize: '14px', textAlign: 'right' }}>Receivers Type</h4>
            </Col>
            <Col xs={24} sm={12} md={16} lg={16} xl={9}>
              <Form.Item
                name="toAddresser"
                initialValue={radioValue}
                rules={[{ required: true, message: 'Please select a receiver type!' }]}
                style={{ marginRight: '220px', marginTop: '20px' }}
              >
                <Radio.Group
                  onChange={radioOnChange}
                  value={radioValue}
                  defaultValue={'unit'}
                >
                  <Radio value={'unit'}>Unit</Radio>
                  <Radio value={'supplier'}>Supplier</Radio>
                  <Radio value={'buyer'}>Buyer</Radio>
                </Radio.Group>
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={24}>
            <Col xs={24} sm={12} md={8} lg={8} xl={8}>
              <Form.Item
                name="addresserNameId"
                label="To"
                rules={[{ required: true }]}
              >
                <Select
                  showSearch
                  placeholder={'Select ' + radioValue}
                  optionFilterProp="children"
                  allowClear
                  onChange={(value, option) =>
                    getAllToAddressByUnit(radioValue)
                  }
                >
                {radioValue === 'unit' && Array.isArray(units)
  ? units.map((unit) => (
        <Option key={unit.id} value={unit.id}>
          {unit.unitName}
        </Option>
      ))
  : radioValue === 'buyer' && Array.isArray(buyers)
  ? buyers.map((buyer) => (
      <Option key={buyer.supplierId} value={buyer.supplierId}>
        {buyer.supplierName}
      </Option>
    ))
  : Array.isArray(suppliers)
  ? suppliers.map((supplier) => (
      <Option key={supplier.supplierId} value={supplier.supplierId}>
        {supplier.supplierName}
      </Option>
    ))
  : null}

                </Select>
              </Form.Item>
            </Col>
            {radioValue === 'unit' && (
              <Col xs={24} sm={12} md={8} lg={8} xl={8}>
                <Form.Item
                  name="toDepartmentId"
                  label="To Department"
                  rules={[{ required: true }]}
                >
                  <Select
                    showSearch
                    placeholder="Select Dept "
                    optionFilterProp="children"
                    allowClear
                  // onChange={getAllToEmployees}
                  >
                    {deps?.map((dep) => {
                      return (
                        <Option key={dep.id} value={dep.id}>
                          {dep.departmentName}
                        </Option>
                      );
                    })}
                  </Select>
                </Form.Item>
              </Col>
            )}

            {radioValue === 'unit' && (
              <>
                <Col xs={24} sm={12} md={8} lg={8} xl={8}>
                  <Form.Item
                    name="attentionPerson"
                    label="Receiver Name"
                  >

                    <Input />
                    {/* </Select> */}
                  </Form.Item>
                </Col>
              </>
            )}
          </Row>

          <Row>
            <Col xs={24} sm={12} md={8} lg={8} xl={8}>

              <Form.Item name="receiversCellNo" label="Receiver's Cell No ">
                <Input placeholder="Enter Receiver CellNo" />
              </Form.Item></Col>
            <Col xs={24} sm={12} md={8} lg={8} xl={8}></Col>
            <Col xs={24} sm={12} md={8} lg={8} xl={8}></Col>
          </Row>
          <Row gutter={12}>
            <Col xs={24} sm={12} md={8} lg={8} xl={8}>
              {/* <Form.Item name="returnable" initialValue={returnaValue} label="Returnable" rules={[
                                { required: false },
                            ]}>
                                <Radio.Group onChange={returnOnChange} value={returnaValue} defaultValue={"N"}>
                                    <Radio value={"YES"}>Yes</Radio>
                                    <Radio value={"NO"}>No</Radio>
                                </Radio.Group>
                            </Form.Item> */}
              <Form.Item name="purpose" label="Purpose">
                <Input placeholder="Enter Purpose" />
              </Form.Item>
              {/* <Form.Item name="value" label="Value">

                                <Input placeholder="Enter Value" disabled />
                            </Form.Item> */}
            </Col>
            <Col xs={24} sm={12} md={8} lg={8} xl={8}>
              {/* <Form.Item
                name="buyerTeam"
                label="Users Buyer Team"
                rules={
                  [
                    // { required: true },
                  ]
                }
              >
                <Input disabled />
              </Form.Item> */}
              <Form.Item
                name="weight"
                label="Weight (KGS-Approximately)"
                rules={[
                  { required: true },
                  {
                    pattern: /^[0-9]+(\.[0-9]{1,2})?$/, // Regular expression to allow numbers with up to 2 decimal places
                    message:
                      'Please enter a valid numeric value with up to 2 decimal places.',
                  },
                ]}
              >
                <Input placeholder="Enter Weight" />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={8} lg={8} xl={8}>
              <Form.Item
                name="status"
                label="Status"
                initialValue={StatusEnum.OPEN}
              >
                <Select
                  showSearch
                  placeholder="Select Status"
                  optionFilterProp="children"
                  allowClear
                  disabled
                >
                  {Object.keys(StatusEnum)?.map((type) => {
                    return (
                      <Option value={StatusEnum[type]}>
                        {StatusEnum[type]}
                      </Option>
                    );
                  })}
                </Select>
              </Form.Item>
            </Col>

          </Row>
          <Row gutter={24}>
            <Col xs={24} sm={12} md={8} lg={8} xl={8}>
              <Form.Item
                name="requestedBy"
                label="Requested By"
                rules={[{ required: true }]}
              >
                <Select
                  showSearch
                  placeholder="Select Name"
                  optionFilterProp="children"
                  allowClear
                  disabled
                >
                  {employee?.map((app) => {
                    return (
                      <Option key={app.employeeId} value={app.employeeId}>
                        {app.employeeName}
                      </Option>
                    );
                  })}
                </Select>
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={8} lg={8} xl={8}>
              <Form.Item
                name="challanaNo"
                label="Challana No"
                rules={[{ required: true, message: 'Color' }]}
              >
                <Input />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={8} lg={8} xl={8}>
              <Form.Item name="remarks" label="Remarks">
                <TextArea placeholder="Enter Remarks" />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={8} lg={8} xl={8}>
              {/* <Form.Item
                name="weight"
                label="Weight (KGS-Approximately)"
                rules={[
                  { required: true },
                  {
                    pattern: /^[0-9]+(\.[0-9]{1,2})?$/, // Regular expression to allow numbers with up to 2 decimal places
                    message:
                      'Please enter a valid numeric value with up to 2 decimal places.',
                  },
                ]}
              >
                <Input placeholder="Enter Weight" />
              </Form.Item> */}
            </Col>
            <Col xs={24} sm={12} md={8} lg={8} xl={8}></Col>
          </Row>
          <Row gutter={24}>
            
              <Form.Item
                name="creatd_user"
                label="Created User"
                style={{ display: 'none' }}
              >
                <Input disabled />
              </Form.Item>
              <Form.Item
                name="purpose"
                label="Purpose"
                style={{ display: 'none' }}
              >
                <Input disabled />
              </Form.Item>
          </Row>
          <Row gutter={24}>
            <Col className="cardComp" xs={24} sm={24} md={12} xl={12}>
              <Card
                size="small"
                title={<span style={{ color: 'white' }}>From Address</span>}
                style={{ textAlign: 'center' }}
                headStyle={{
                  backgroundColor: '#047595',
                  color: 'black',
                  border: 0,
                }}
              >
                <Descriptions column={{ xs: 1, sm: 2, md: 2, lg: 3, xl: 3 }}>
                  <Descriptions.Item label="Line One">
                    {addressData[0]?.lineOne}
                  </Descriptions.Item>
                  <Descriptions.Item label="Line Two">
                    {addressData[0]?.lineTwo}
                  </Descriptions.Item>
                </Descriptions>
                <Descriptions column={{ xs: 1, sm: 2, md: 2, lg: 3, xl: 3 }}>
                  <Descriptions.Item label="City">
                    {addressData[0]?.city}
                  </Descriptions.Item>
                  <Descriptions.Item label="Postal code">
                    {addressData[0]?.pinCode}
                  </Descriptions.Item>
                  <Descriptions.Item label="Dist">
                    {addressData[0]?.dist}
                  </Descriptions.Item>
                  <Descriptions.Item label="State">
                    {addressData[0]?.state}
                  </Descriptions.Item>
                  <Descriptions.Item label="Country">
                    {addressData[0]?.country}
                  </Descriptions.Item>
                  <Descriptions.Item label="MobileNo">
                    {addressData[0]?.mobileNo}
                  </Descriptions.Item>
                </Descriptions>
              </Card>
            </Col>
            <Col className="cardComp" xs={24} sm={24} md={12} xl={12}>
              <Card
                size="small"
                title={<span style={{ color: 'white' }}>To Address</span>}
                style={{ textAlign: 'center' }}
                headStyle={{
                  backgroundColor: '#047595',
                  color: 'black',
                  border: 0,
                }}
              >
                <Descriptions column={{ xs: 1, sm: 2, md: 2, lg: 3, xl: 3 }}>
                  <Descriptions.Item label="Line One">
                    {toAddressData[0]?.lineOne}
                  </Descriptions.Item>
                  <Descriptions.Item label="Line Two">
                    {toAddressData[0]?.lineTwo}
                  </Descriptions.Item>
                </Descriptions>
                <Descriptions column={{ xs: 1, sm: 2, md: 2, lg: 3, xl: 3 }}>
                  <Descriptions.Item label="City">
                    {toAddressData[0]?.city}
                  </Descriptions.Item>
                  <Descriptions.Item label="Postal code">
                    {toAddressData[0]?.pinCode}
                  </Descriptions.Item>
                  <Descriptions.Item label="Dist">
                    {toAddressData[0]?.dist}
                  </Descriptions.Item>
                  <Descriptions.Item label="State">
                    {toAddressData[0]?.state}
                  </Descriptions.Item>
                  <Descriptions.Item label="Country">
                    {toAddressData[0]?.country}
                  </Descriptions.Item>
                  <Descriptions.Item label="MobileNo">
                    {toAddressData[0]?.mobileNo}
                  </Descriptions.Item>
                </Descriptions>
              </Card>
            </Col>
          </Row>
        </Form>
        <br />
        <Card>
          <Row>
          <Col xs={24} sm={12} md={8} lg={6} xl={6}>
                        <Form.Item label="File Upload" name="image">
                            <Upload
                                listType="picture"
                                fileList={fileList}
                                onChange={handleUploadChange}
                                onRemove={handleRemove}
                                customRequest={({ file, onSuccess }) => {
                                    if (onSuccess) {
                                        setTimeout(() => onSuccess("ok"), 0);
                                    }
                                }}
                            >
                                <Button icon={<UploadOutlined />}>Upload</Button>
                            </Upload>
                        </Form.Item>
                    </Col>

          </Row>
        </Card>
        <Card>
          <Form layout="vertical" onFinish={onItemAdd} form={itemForm}>
            {' '}
            <h1
              style={{ color: '#6b54bf', fontSize: '15px', textAlign: 'left' }}
            >
              Item Details
            </h1>
            <Row gutter={14} justify={'end'}>
              <Col xs={{ span: 24 }} sm={{ span: 24 }} md={{ span: 4 }} lg={{ span: 4 }} xl={{ span: 4 }}
              >
              <Radio.Group
  value={manualEntry ? 'manual' : 'master'}
  onChange={(e) => toggleManualEntry(e.target.value)}
>
  <Radio.Button value="manual">Manual Entry</Radio.Button>
  <Radio.Button value="master">Master Entry</Radio.Button>
</Radio.Group>
              </Col>
            </Row>
            <Row gutter={14}>
              {manualEntry ? (
                <>
                  <Col xs={{ span: 24 }} sm={{ span: 24 }} md={{ span: 4 }} lg={{ span: 5 }} xl={{ span: 5 }}>
                    <Form.Item
                      name="itemType"
                      label="Item Type"
                      rules={[
                        { required: true, message: 'Item Type required' },
                      ]}
                    >
                      <Select placeholder="Select Item Type">
                        <Option value={'garment'}>Garment</Option>
                        <Option value={'fabric'}>Fabric</Option>
                        <Option value={'trim'}>Trim</Option>
                      </Select>
                    </Form.Item>
                  </Col>
                  <Col xs={{ span: 24 }} sm={{ span: 24 }} md={{ span: 4 }} lg={{ span: 5 }} xl={{ span: 5 }}>
                    <Form.Item
                      name="itemCode"
                      label="Item Code"
                      rules={[
                        { message: 'Item Code required' },
                      ]}
                    >
                      <Input />
                    </Form.Item>
                  </Col>
                  <Col xs={{ span: 24 }} sm={{ span: 24 }} md={{ span: 4 }} lg={{ span: 5 }} xl={{ span: 5 }}>
                    <Form.Item
                      name="itemName"
                      label="Item Name"
                      rules={[
                        { required: true, message: 'Item Name is required' },
                      ]}
                    >
                      <Input />
                    </Form.Item>
                  </Col>
                  <Col xs={{ span: 24 }} sm={{ span: 24 }} md={{ span: 4 }} lg={{ span: 5 }} xl={{ span: 5 }}>
                    <Form.Item
                      name="description"
                      label="Description"
                      rules={[
                        { required: false, message: 'M3 Code is required' },
                      ]}
                    >
                      <Input />
                    </Form.Item>
                  </Col>
                  <Col xs={{ span: 24 }} sm={{ span: 24 }} md={{ span: 4 }} lg={{ span: 4 }} xl={{ span: 2 }}>
                    <Form.Item
                      name="uom"
                      label="UOM"
                      rules={[{ required: true, message: 'UOM is required' }]}
                    >
                      <Input />
                      {/* <Select placeholder="Please Select Uom">
                        {
                          uomData?.map((rec) => {
                            return (
                              <Option key={rec.uomId} value={rec.uomName}>{rec.uomName}</Option>)
                          })
                        }
                      </Select> */}
                    </Form.Item>
                  </Col>
                  <Col xs={{ span: 24 }} sm={{ span: 24 }} md={{ span: 4 }} lg={{ span: 4 }} xl={{ span: 2 }}>
                    <Form.Item
                      name="qty"
                      label="Qty"
                      rules={[{ required: true, message: 'Qty required' }]}
                    >
                      <Input onChange={calculateAmount} />
                    </Form.Item>
                  </Col>
                  <Col xs={{ span: 24 }} sm={{ span: 24 }} md={{ span: 4 }} lg={{ span: 4 }} xl={{ span: 4 }}>
                    <Form.Item
                      name="poNumber"
                      label="Reference Number (PO /SO)"
                      rules={[{ message: 'Reference Number (PO /SO)' }]}
                    >
                      <Input />
                    </Form.Item>
                  </Col>
                  
                  {/* <Col xs={{ span: 24 }} sm={{ span: 24 }} md={{ span: 4 }} lg={{ span: 4 }} xl={{ span: 4 }}>
                    <Form.Item
                      name="color"
                      label="Color"
                      rules={[{ required: true, message: 'Color' }]}
                    >
                      <Input />
                    </Form.Item>
                  </Col>
                  <Col xs={{ span: 24 }} sm={{ span: 24 }} md={{ span: 4 }} lg={{ span: 4 }} xl={{ span: 4 }}>
                    <Form.Item
                      name="style"
                      label="Style"
                      rules={[{ required: true, message: 'Style' }]}
                    >
                      <Input />
                    </Form.Item>
                  </Col>
                  <Col xs={{ span: 24 }} sm={{ span: 24 }} md={{ span: 4 }} lg={{ span: 4 }} xl={{ span: 4 }}>
                    <Form.Item
                      name="pieces"
                      label="Pieces"
                      rules={[{ required: true, message: 'Pieces' }]}
                    >
                      <Input />
                    </Form.Item>
                  </Col> */}
                  {/* <Col xs={{ span: 24 }} sm={{ span: 24 }} md={{ span: 4 }} lg={{ span: 4 }} xl={{ span: 2 }}>
                                            <Form.Item name='rate' label='Rate' rules={[
                                                { required: true, message: 'Rate is required' },
                                            ]}>
                                                <Input onChange={calculateAmount} />
                                            </Form.Item>
                                        </Col>
                                        <Col xs={{ span: 24 }} sm={{ span: 24 }} md={{ span: 4 }} lg={{ span: 4 }} xl={{ span: 3 }}>
                                            <Form.Item name='amount' label='Amount' rules={[{ required: true, message: 'Amount is required' }]}>
                                                <Input disabled />
                                            </Form.Item>
                                        </Col> */}
                </>
              ) : (
                <>
                  <Col xs={{ span: 24 }} sm={{ span: 24 }} md={{ span: 4 }} lg={{ span: 4 }} xl={{ span: 4 }}>
                    <Form.Item
                      name="itemCode"
                      label="Item Code"
                      rules={[
                        { message: 'Item Code is required' },
                      ]}
                    >
                      <Select
                        showSearch
                        allowClear
                        optionFilterProp="children"
                        placeholder="Select Item Code"
                        dropdownMatchSelectWidth={false}
                        onChange={getAllItemsByCode}
                      >
                        {itemData?.map((e) => {
                          return (
                            <Option key={e.itemId} value={e.itemCode}>
                              {e.itemCode} - {e.itemName}
                            </Option>
                          );
                        })}
                      </Select>
                    </Form.Item>
                  </Col>
                  <Col xs={{ span: 24 }} sm={{ span: 24 }} md={{ span: 4 }} lg={{ span: 4 }} xl={{ span: 5 }}>
                    <Form.Item
                      name="itemName"
                      label="Item Name"
                      rules={[
                        { required: true, message: 'Item Name required' },
                      ]}
                    >
                      <Input disabled />
                    </Form.Item>
                  </Col>
                  <Col xs={{ span: 24 }} sm={{ span: 24 }} md={{ span: 4 }} lg={{ span: 4 }} xl={{ span: 5 }}>
                    <Form.Item
                      name="itemType"
                      label="Item Type"
                      rules={[
                        { required: true, message: 'Item Type required' },
                      ]}
                    >
                      <Input disabled />
                    </Form.Item>
                  </Col>
                  <Col xs={{ span: 24 }} sm={{ span: 24 }} md={{ span: 4 }} lg={{ span: 4 }} xl={{ span: 5 }}>
                    <Form.Item
                      name="description"
                      label="Description"
                      rules={[
                        { required: false, message: 'Description is required' },
                      ]}
                    >
                      <Input disabled />
                    </Form.Item>
                  </Col>
                  <Col xs={{ span: 24 }} sm={{ span: 24 }} md={{ span: 4 }} lg={{ span: 4 }} xl={{ span: 2 }}>
                    <Form.Item
                      name="uom"
                      label="UOM"
                      rules={[{ required: true, message: 'UOM is required' }]}
                    >
                      <Input disabled />
                    </Form.Item>
                  </Col>
                  <Col xs={{ span: 24 }} sm={{ span: 24 }} md={{ span: 4 }} lg={{ span: 4 }} xl={{ span: 2 }}>
                    <Form.Item
                      name="qty"
                      label="Qty"
                      rules={[{ required: true, message: 'Qty required' }]}
                    >
                      <Input onChange={calculateAmount} />
                    </Form.Item>
                  </Col>
                  <Col xs={{ span: 24 }} sm={{ span: 24 }} md={{ span: 4 }} lg={{ span: 4 }} xl={{ span: 4 }}>
                    <Form.Item
                      name="poNumber"
                      label="Reference Number (PO /SO)"
                      rules={[{ message: 'Reference Number (PO /SO)' }]}
                    >
                      <Input />
                    </Form.Item>
                  </Col>
                 
                  {/* <Col xs={{ span: 24 }} sm={{ span: 24 }} md={{ span: 4 }} lg={{ span: 4 }} xl={{ span: 4 }}>
                    <Form.Item
                      name="color"
                      label="Color"
                      rules={[{ required: true, message: 'Color' }]}
                    >
                      <Input />
                    </Form.Item>
                  </Col>
                  <Col xs={{ span: 24 }} sm={{ span: 24 }} md={{ span: 4 }} lg={{ span: 4 }} xl={{ span: 4 }}>
                    <Form.Item
                      name="style"
                      label="Style"
                      rules={[{ required: true, message: 'Style' }]}
                    >
                      <Input />
                    </Form.Item>
                  </Col>
                  <Col xs={{ span: 24 }} sm={{ span: 24 }} md={{ span: 4 }} lg={{ span: 4 }} xl={{ span: 4 }}>
                    <Form.Item
                      name="pieces"
                      label="Pieces"
                      rules={[{ required: true, message: 'Pieces' }]}
                    >
                      <Input />
                    </Form.Item>
                  </Col> */}
                  {/* <Col xs={{ span: 24 }} sm={{ span: 24 }} md={{ span: 4 }} lg={{ span: 4 }} xl={{ span: 2 }}>
                                            <Form.Item name='rate' label='Rate' rules={[
                                                { required: true, message: 'Rate is required' },
                                            ]}>
                                                <Input onChange={calculateAmount} />
                                            </Form.Item>
                                        </Col>
                                        <Col xs={{ span: 24 }} sm={{ span: 24 }} md={{ span: 4 }} lg={{ span: 4 }} xl={{ span: 3 }}>
                                            <Form.Item name='amount' label='Amount' rules={[{ required: true, message: 'Amount is required' }]}>
                                                <Input disabled />
                                            </Form.Item>
                                        </Col> */}
                </>
              )}
            </Row>
            <Row justify={'end'}>
              <Button disabled={addVisible} type="primary" htmlType="submit">
                {btnType}
              </Button>
            </Row>
          </Form>
        </Card>
        {itemTableVisible ? (
          <>
            <Table
              columns={columns}
              dataSource={itemTableData}
              scroll={{ x: 'max-content' }}
            />
          </>
        ) : (
          <></>
        )}
      </Card>
      <Card title='Approval Details'>
        <Row gutter={24}>
           <Col
                xs={{ span: 24 }}
                sm={{ span: 24 }}
                md={{ span: 5, offset: 1 }}
                lg={{ span: 5, offset: 1 }}
                xl={{ span: 5, offset: 1 }}
              >
                <Form.Item
                  name="assignBy"
                  label="Approval User"
                  rules={[{ required: true }]}
                >
                  <Select
                    showSearch
                    placeholder="Select User "
                    optionFilterProp="children"
                    allowClear
                    onChange={getAllApprovalIdUser}
                  >
                    {user.map((u) => {
                      return (
                        <Option key={u.approvalUserId} value={u.approvalUserId}>
                          {u.approvalUser}
                        </Option>
                      );
                    })}
                  </Select>
                </Form.Item>
              </Col>
              <Col
                xs={{ span: 24 }}
                sm={{ span: 24 }}
                md={{ span: 5, offset: 1 }}
                lg={{ span: 5, offset: 1 }}
                xl={{ span: 5, offset: 1 }}
              >
                <Form.Item
                  name="emailId"
                  label="Email Id"
                  rules={[{ required: true }]}
                >
                  <Input disabled />
                </Form.Item>
              </Col>
        </Row>
      </Card>
      <Row style={{ paddingTop: '30px' }} justify={'end'}>
        <Col
          xs={{ span: 24 }}
          sm={{ span: 24 }}
          md={{ span: 4 }}
          lg={{ span: 4 }}
          xl={{ span: 2 }}
        >
          <Button
            type="primary"
            onClick={onSubmit}
            disabled={itemTableData.length > 0 ? false : true}
          >
            Submit
          </Button>
        </Col>
        <Col
          xs={{ span: 24 }}
          sm={{ span: 24 }}
          md={{ span: 4 }}
          lg={{ span: 4 }}
          xl={{ span: 2 }}
        >
          <Button onClick={onReset}>Reset</Button>
        </Col>
      </Row>
    </>
  );
};

export default DCForm;
