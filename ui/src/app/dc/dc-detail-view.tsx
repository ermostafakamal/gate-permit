import { AntDesignOutlined, ArrowLeftOutlined, DownloadOutlined, PrinterOutlined } from "@ant-design/icons";
import { Avatar, Button, Card, Col, Descriptions, Image, message, Modal, Row, Table, Tooltip } from "antd";
import DescriptionsItem from "antd/es/descriptions/Item";
import { DcIdReq, ToAddressReq, UnitReq } from "libs/shared-models";
import { AddressService, config, DcService } from "libs/shared-services";
import moment from "moment";
import React, { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import DcPrint from './dc-print';

export interface DcViewProps {
  dcId: number
}

export const DcDetailsView = (props: DcViewProps) => {
  const [data, setData] = useState<any[]>([])
  const [isModalVisible, setIsModalVisible] = useState<boolean>(false);
  const page = 1
  const navigate = useNavigate();
  const [addressData, setAddressData] = useState<any>([]);
  const service = new DcService();
  const addressService = new AddressService();
  const [toAddressData, setToAddressData] = useState<any>([]);
  const { id, security } = useParams();
  const location = useLocation();
  const currentRoute = location.pathname;
  const fileRootPath = config.IMAGE_UPLOAD_URL;
  useEffect(() => {
    getDc();
  }, [id])

  const getDc = () => {
    const req = new DcIdReq(Number(id))
    service.getDcDetailsById(req).then(res => {
      if (res.status) {
        setData(res.data)
      }
    })
  }
  useEffect(() => {
    if (data) {
      getFromAddress(data[0]?.fromUnitId),

        getAllToAddressByUnit(data)
    }

  }, [data])


  const getFromAddress = (val) => {
    const req = new UnitReq()
    req.unitId = data[0]?.fromUnitId
    addressService.getAllAddressByUnit(req).then(res => {
      if (res) {
        setAddressData(res.data);

      }
    }).catch(err => {
      message.error("Something went wrong");
    })
  };
  const getAllToAddressByUnit = async (val) => {
    const req = new ToAddressReq()
    req.addresser = data[0]?.toAddresser
    req.addresserNameId = data[0]?.toAddresserNameId
    addressService.getAllToAddressByUnit(req).then(res => {
      if (res) {
        console.log(res, 'resss');
        setToAddressData(res.data);
      }
    }).catch(err => {
      message.error("Something went wrong");
    })
  };

  const handleDownload = (fileName) => {
    const fileUrl = `${config.IMAGE_UPLOAD_URL}/${fileName}`;

    fetch(fileUrl)
      .then(response => {
        if (response.ok) {
          response.blob().then(blob => {
            const link = document.createElement('a');
            link.href = window.URL.createObjectURL(blob);

            // Set the download attribute to the file name
            link.download = fileName; // Use the fileName directly for the download
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
          });
        } else {
          message.error('Failed to download the file');
        }
      })
      .catch(error => {
        console.error('Error while downloading the file:', error);
        message.error('An error occurred while downloading the file');
      });
  };

  
  
  const dcType = data[0]?.dcType
  console.log(dcType, 'dccc')

  const itemColumns: any = [
    {
      title: 'S No',
      key: 'sno',
      width: '70px',
      render: (text, object, index) => (page - 1) * 10 + (index + 1),
      onCell: (record: any) => ({
        rowSpan: record.rowSpan,
      }),
      fixed: 'left',
      responsive: ['lg'],
      hideOnXs: true,
      hideOnSm: true,
      style: { fontSize: '14px' },
    },
    {
      title: 'Item Type',
      key: 'Item Type',
      dataIndex: 'itemType',
      // responsive: ['lg'],
      hideOnXs: true,
      hideOnSm: true,
    },
    {
      title: 'Item Code',
      key: 'itemCode',
      dataIndex: 'itemCode',
      responsive: ['lg'],
      hideOnXs: true,
      hideOnSm: true,
      style: { fontSize: '14px' },
    },
    {
      title: 'Item Name',
      key: 'Item Name',
      dataIndex: 'itemName',
      // responsive: ['lg'],
      hideOnXs: true,
      hideOnSm: true,
    },
    {
      title: 'Description',
      key: 'Description',
      dataIndex: 'description',
      // responsive: ['lg'],
      hideOnXs: true,
      hideOnSm: true,
    },
    {
      title: 'Uom',
      key: 'Uom',
      dataIndex: 'uom',
      hideOnXs: true,
      hideOnSm: true,
    },
    {
      title: 'Quantity',
      key: 'Quantity',
      dataIndex: 'qty',
      align: 'right',
      hideOnXs: true,
      hideOnSm: true,
    },
    {
      title: 'Reference Number (PO /SO)',
      key: 'PO Number',
      dataIndex: 'poNumber',
      align: 'right',
      hideOnXs: true,
      hideOnSm: true,
    },

    // {
    //   title: 'Color',
    //   key: 'Color',
    //   dataIndex: 'color',
    //   align: 'right',
    //   hideOnXs: true,
    //   hideOnSm: true,
    // },
    // {
    //   title: 'Style',
    //   key: 'Style',
    //   dataIndex: 'style',
    //   align: 'right',
    //   hideOnXs: true,
    //   hideOnSm: true,
    // },
    // {
    //   title: 'Pieces',
    //   key: 'Pieces',
    //   dataIndex: 'pieces',
    //   align: 'right',
    //   hideOnXs: true,
    //   hideOnSm: true,
    // },
    // {
    //   title: 'Rate',
    //   key: 'Rate',
    //   dataIndex: 'rate',
    //   align: 'right',
    //   hideOnXs: true,
    //   hideOnSm: true,
    // },
    // {
    //   title: 'Amount',
    //   key: 'Amount',
    //   dataIndex: 'amount',
    //   align: 'right',
    //   hideOnXs: true,
    //   hideOnSm: true,
    // },
  ];

  if (dcType === 'returnable') {
    itemColumns.push(
      {
        title: 'Return Quantity',
        key: 'returningQty',
        dataIndex: 'returningQty',
        align: 'right',


      },
      {
        title: 'Return Remarks',
        key: 'returnRemarks',
        dataIndex: 'returnRemarks',
        align: 'right',
      },
      {
        title: 'Write Off Qty',
        key: 'writeOffQty',
        dataIndex: 'writeOffQty',
        align: 'right',
      }
    );
  }

  const handleCancel = () => {
    setIsModalVisible(false);
  };

  // const printDc = () => {
  //   const divContents = document.getElementById('printme').innerHTML;
  //   const orderHTML = '<html><head><title></title></head><body>' + divContents + '</body></html>'
  //   const element = window.open('', '', 'height=700, width=1024');
  //   element.document.write(divContents);
  //   document.body.innerHTML = orderHTML;
  //   getCssFromComponent(document, element.document);
  //   element.document.close();
  //   element.print();
  //   element.close(); // to close window when click on cancel/Save
  //   setIsModalVisible(true); // model should be open
  // };

  /**
 * get form data 
 * @param fromDoc 
 * @param toDoc 
 */
  const getCssFromComponent = (fromDoc: Document, toDoc: Document) => {
    Array.from(fromDoc.styleSheets).forEach((styleSheet: CSSStyleSheet) => {
      try {
        if (styleSheet?.cssRules) { // true for inline styles and same-origin stylesheets
          const newStyleElement = toDoc.createElement("style");
          Array.from(styleSheet.cssRules).forEach((cssRule: CSSRule) => {
            newStyleElement.appendChild(toDoc.createTextNode(cssRule.cssText));
          });
          toDoc.head.appendChild(newStyleElement);
        }
      } catch (e) {
        console.warn("Could not access stylesheet rules for", styleSheet.href, e);
      }
    });
  };
  const openPrint = () => {
    setIsModalVisible(true);
  }
  const isDetailView = location.pathname === '/dc-detail-view';

  const conditionForReturn = true;
  return (
    <div>
      <Card title="Gate Pass Detail View" headStyle={{ backgroundColor: '#047595', border: 0, color: 'black' }} extra={
        <span style={{ color: 'white' }}>
          {data[0]?.is_accepted === 'YES' ? <Button className='panel_button' onClick={openPrint} icon={<PrinterOutlined />}
            style={{ backgroundColor: '#4CAF50', color: 'white', border: 'none', marginRight: '10px', }}>
            Print
          </Button> : ''}
          <Button
            className='panel_button'
            onClick={() => {
              const routePath = security ? `/dc-security` : `/dc-view`;
              //                 let routePath;
              // if (security) {
              //   routePath = `/dc-security`;
              // } else if (conditionForReturn) {
              //   routePath = `/dc-return-view`;
              // } else {
              //   routePath = `/dc-view`;
              // }
              navigate(routePath)
            }}
            icon={<ArrowLeftOutlined />}
            style={{ backgroundColor: '#f44336', color: 'white', border: 'none' }}
          >
            BACK
          </Button>
        </span>
      } >
        <Descriptions size='small' column={{ xs: 1, sm: 2, md: 2, lg: 3, xl: 3 }}>
          <DescriptionsItem label={<span style={{ fontWeight: 'bold', color: 'darkblack' }}>Gate Pass Number</span>}>{data[0]?.dcNumber}</DescriptionsItem>
          {data[0]?.dispatchChallanNo && <DescriptionsItem label={<span style={{ fontWeight: 'bold', color: 'darkblack' }}>Dispatch Challan No</span>}>{data[0]?.dispatchChallanNo}</DescriptionsItem>}
          <DescriptionsItem label={<span style={{ fontWeight: 'bold', color: 'darkblack' }}>Created Date</span>}>{moment(data[0]?.createdDate)?.format('YYYY-MM-DD')}</DescriptionsItem>
          <DescriptionsItem label={<span style={{ fontWeight: 'bold', color: 'darkblack' }}>Created By</span>}>{data[0]?.created_user}</DescriptionsItem>
          {/* <DescriptionsItem label={<span style={{ fontWeight: 'bold', color: 'darkblack' }}>Returnable</span>}>{data[0]?.returnable}</DescriptionsItem> */}
          <DescriptionsItem label={<span style={{ fontWeight: 'bold', color: 'darkblack' }}>Value</span>}>{data[0]?.value}</DescriptionsItem>
          <DescriptionsItem label={<span style={{ fontWeight: 'bold', color: 'darkblack' }}>Department</span>}>{data[0]?.department}</DescriptionsItem>
          <DescriptionsItem label={<span style={{ fontWeight: 'bold', color: 'darkblack' }}>To Department</span>}>{data[0]?.toDepartment}</DescriptionsItem>
          <DescriptionsItem label={<span style={{ fontWeight: 'bold', color: 'darkblack' }}>Weight (Kg)</span>}>{data[0]?.weight}</DescriptionsItem>
          <DescriptionsItem label={<span style={{ fontWeight: 'bold', color: 'darkblack' }}>Purpose</span>}>{data[0]?.purpose}</DescriptionsItem>
          <DescriptionsItem label={<span style={{ fontWeight: 'bold', color: 'darkblack' }}>Status</span>}>{data[0]?.status}</DescriptionsItem>
          <DescriptionsItem label={<span style={{ fontWeight: 'bold', color: 'darkblack' }}>Requested By</span>}>{data[0]?.requestedBy}</DescriptionsItem>
          <DescriptionsItem label={<span style={{ fontWeight: 'bold', color: 'darkblack' }}>Attention Person</span>}>{data[0]?.attentionPerson}</DescriptionsItem>
          <DescriptionsItem label={<span style={{ fontWeight: 'bold', color: 'darkblack' }}>Gate Pass Assign</span>}>{data[0]?.isDcAssign}</DescriptionsItem>
          <DescriptionsItem label={<span style={{ fontWeight: 'bold', color: 'darkblack' }}>Assigned To</span>}>{data[0]?.assignBy}</DescriptionsItem>
          <DescriptionsItem label={<span style={{ fontWeight: 'bold', color: 'darkblack' }}>Email</span>}>{data[0]?.emailId}</DescriptionsItem>
          <DescriptionsItem label={<span style={{ fontWeight: 'bold', color: 'darkblack' }}>Remarks</span>}>{data[0]?.remarks}</DescriptionsItem>
          <DescriptionsItem label={<span style={{ fontWeight: 'bold', color: 'darkblack' }}>Is Accepted</span>}>{data[0]?.is_accepted}</DescriptionsItem>
          <DescriptionsItem label={<span style={{ fontWeight: 'bold', color: 'darkblack' }}>Accepted By</span>}>{data[0]?.acceptedUser}</DescriptionsItem>
          <DescriptionsItem label={<span style={{ fontWeight: 'bold', color: 'darkblack' }}>Is GatePass Received </span>}>{data[0]?.isDcReceived}</DescriptionsItem>
          <DescriptionsItem label={<span style={{ fontWeight: 'bold', color: 'darkblack' }}>Received User</span>}>{data[0]?.received_user}</DescriptionsItem>
          <DescriptionsItem label={<span style={{ fontWeight: 'bold', color: 'darkblack' }}>challana No</span>}>{data[0]?.challanaNo}</DescriptionsItem>
          <Descriptions.Item label={<span style={{ fontWeight: 'bold', color: 'darkblack' }}>File Data</span>}>
      {data[0]?.fileName ? (
        <div style={{ textAlign: 'center', marginTop: 15 }}>
          <Image
            src={`${config.IMAGE_UPLOAD_URL}/${data[0].fileName}`}
            alt="Gate Pass Data"
            style={{
              width: '150px',
              height: '150px',
              objectFit: 'cover',
              borderRadius: '50%',
              border: '2px solid #f0f0f0',
            }}
            preview={true}
          />
        </div>
      ) : (
        <Avatar
          size={120}
          icon={<AntDesignOutlined />}
          alt="Employee Image"
          style={{ marginBottom: 16, marginLeft: "30%" }}
        />
      )}

      <Tooltip title="Download File" color="purple">
        <Button
          icon={<DownloadOutlined />}
          style={{
            border: '1px solid black',
            backgroundColor: 'transparent',
          }}
          onClick={() => handleDownload(data[0]?.fileName)} // Trigger download with the file name
        />
      </Tooltip>
    </Descriptions.Item>

        </Descriptions>


        <Row gutter={24}>

          <Col className="cardComp" xs={24} sm={24} md={12} xl={12}>
            <Card>
              <Descriptions >
                <DescriptionsItem label={<span style={{ fontWeight: 'bold', color: 'darkblack' }}>From Address</span>}>{data[0]?.fromUnit}</DescriptionsItem>
              </Descriptions>
              <Descriptions >
                <Descriptions.Item label="Line One">{addressData[0]?.lineOne}</Descriptions.Item>
                <Descriptions.Item label="Line Two">{addressData[0]?.lineTwo}</Descriptions.Item>
              </Descriptions>
              <Descriptions ><Descriptions.Item label="City">{addressData[0]?.city}</Descriptions.Item>
                <Descriptions.Item label="Pin code">{addressData[0]?.pinCode}</Descriptions.Item>
                <Descriptions.Item label="Dist">{addressData[0]?.dist}</Descriptions.Item>
                <Descriptions.Item label="State">{addressData[0]?.state}</Descriptions.Item>
                <Descriptions.Item label="Country">{addressData[0]?.country}</Descriptions.Item>
                <Descriptions.Item label="MobileNo">{addressData[0]?.mobileNo}</Descriptions.Item>
              </Descriptions>
            </Card>
          </Col>
          <Col className="cardComp" xs={24} sm={24} md={12} xl={12}>
            <Card>
              <Descriptions >
                <DescriptionsItem label={<span style={{ fontWeight: 'bold', color: 'darkblack' }}>To Address</span>}>{data[0]?.toAddresserName
                }</DescriptionsItem>
              </Descriptions>
              <Descriptions >
                <Descriptions.Item label="Line One">{toAddressData[0]?.lineOne}</Descriptions.Item>
                <Descriptions.Item label="Line Two">{toAddressData[0]?.lineTwo}</Descriptions.Item>
              </Descriptions>
              <Descriptions ><Descriptions.Item label="City">{toAddressData[0]?.city}</Descriptions.Item>
                <Descriptions.Item label="Pin code">{toAddressData[0]?.pinCode}</Descriptions.Item>
                <Descriptions.Item label="Dist">{toAddressData[0]?.dist}</Descriptions.Item>
                <Descriptions.Item label="State">{toAddressData[0]?.state}
                </Descriptions.Item>
                <Descriptions.Item label="Country">{toAddressData[0]?.country}</Descriptions.Item>
                <Descriptions.Item label="MobileNo">{toAddressData[0]?.mobileNo}</Descriptions.Item>
              </Descriptions>
            </Card>
          </Col>
          <Col className="cardComp" xs={24} sm={24} md={24} xl={24}>
            <Table
              rowKey={record => record.dc_item_id}
              columns={itemColumns}
              dataSource={data}
              pagination={false}
              scroll={{ x: '10' }}
            />
            {isModalVisible ?
              <Modal
                className='print-docket-modal'
                key={'modal' + Date.now()}
                width={'75%'}
                style={{ top: 30, alignContent: 'right' }}
                visible={isModalVisible}
                title={<React.Fragment>
                </React.Fragment>}
                onCancel={handleCancel}
                footer={[

                ]}
              >

                <DcPrint dcId={id} />
              </Modal> : ""}
          </Col>
        </Row>
      </Card>
    </div>

  )

}

export default DcDetailsView

