import { BankOutlined, EditOutlined, MoreOutlined, RightSquareOutlined, SearchOutlined } from '@ant-design/icons';
import { Modal, Table, Input, Form, Popconfirm, Card, Row, Button, Col, Tooltip, Divider, message, Drawer, Switch, Dropdown, Menu } from 'antd';
import { SupplierService, UomService, WarehouseService } from 'libs/shared-services';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

import { CreateUomDto, CreateWarehouseDto, UnitReq } from 'libs/shared-models';
import Highlighter from 'react-highlight-words'
import React from 'react';
import UomForm from './uom-form';

const UomGrid = () => {
    const [responseData, setResponseData] = useState<any>([]);
    const service = new UomService();
    const [drawerVisible, setDrawerVisible] = useState(false);
    const [page, setPage] = React.useState(1);
    const [pageSize, setPageSize] = React.useState(10);
    const [selectedUom, setSelectedUom] = useState<any>(undefined);
    const [searchText, setSearchText] = useState('');
    const [searchedColumn, setSearchedColumn] = useState('');
    const searchInput = useRef(null);

    const handleSearch = (selectedKeys, confirm, dataIndex) => {
        confirm();
        setSearchText(selectedKeys[0]);
        setSearchedColumn(dataIndex);
    };

    const handleReset = (clearFilters) => {
        clearFilters();
        setSearchText('');
    };

    const getColumnSearchProps = (dataIndex: string) => ({
        filterDropdown: ({ setSelectedKeys, selectedKeys, confirm, clearFilters }) => (
            <div style={{ padding: 8 }}>
                <Input
                    ref={searchInput}
                    placeholder={`Search ${dataIndex}`}
                    value={selectedKeys[0]}
                    onChange={e => setSelectedKeys(e.target.value ? [e.target.value] : [])}
                    onPressEnter={() => handleSearch(selectedKeys, confirm, dataIndex)}
                    style={{ width: 188, marginBottom: 8, display: 'block' }}
                />
                <Button
                    type="primary"
                    onClick={() => handleSearch(selectedKeys, confirm, dataIndex)}
                    icon={<SearchOutlined />}
                    size="small"
                    style={{ backgroundColor: "#047595", color: "white", width: 90, marginRight: 8 }}
                >
                    Search
                </Button>
                <Button size="small" style={{ width: 90 }}
                    onClick={() => {
                        handleReset(clearFilters)
                        setSearchedColumn(dataIndex);
                        confirm({ closeDropdown: true });
                    }}>
                    Reset
                </Button>
            </div>
        ),
        filterIcon: filtered => (
            <SearchOutlined type="search" style={{ color: filtered ? 'white' : "white" }} />
        ),
        onFilter: (value, record) =>
            record[dataIndex]
                ? record[dataIndex]
                    .toString()
                    .toLowerCase()
                    .includes(value.toLowerCase())
                : false,
        onFilterDropdownVisibleChange: visible => {
            if (visible) { setTimeout(() => searchInput.current.select()); }
        },
        render: text =>
            text ? (
                searchedColumn === dataIndex ? (
                    <Highlighter
                        highlightStyle={{ backgroundColor: '#ffc069', padding: 0 }}
                        searchWords={[searchText]}
                        autoEscape
                        textToHighlight={text.toString()}
                    />
                ) : text
            )
                : null
    })

    useEffect(() => {
        getAllUom()
    }, []);
    const getAllUom = () => {

        service.getAllUom().then(res => {
            console.log(res)
            if (res) {
                setResponseData(res.data);
            }
        });
    }

    const openFormWithData = (viewData: CreateUomDto) => {
        setDrawerVisible(true);
        setSelectedUom(viewData);
    }

    const closeDrawer = () => {
        setDrawerVisible(false);
    }

    const deleteUom = (dto: CreateUomDto) => {
        dto.isActive = dto.isActive ? false : true;
        service.activateOrDeactivateUom(dto).then(res => {
            console.log(res);
            if (res.status) {
                message.success(res.internalMessage);
            } else {
                message.error(res.internalMessage);
            }
        }).catch(err => {
            message.error(err.message);
        })
    }

   


    const columnsSkelton: any = [
        {
            title: 'S No',
            key: 'sno',
            width: 60,
            responsive: ['sm'],
            onHeaderCell: () => ({
                style: { backgroundColor: '#047595', color: 'white' },
            }),
            render: (text, object, index) => (page - 1) * pageSize + (index + 1),
        },
        {
            key: "1",
            title: "UOM Name",
            dataIndex: "uomName",
            ...getColumnSearchProps('uomName'),
            onHeaderCell: () => ({
                style: { backgroundColor: '#047595', color: 'white' },
            }),
        },
        
      
        {
            title: 'Action',
            dataIndex: 'action',
            align: "center",
            onHeaderCell: () => ({
                style: { backgroundColor: '#047595', color: 'white' },
            }),
            render: (text, rowData) => (
                <Dropdown
                    overlay={
                        <Menu>
                            {/* Edit Item */}
                            <Menu.Item
                                key="1"
                                icon={<EditOutlined className={'editSamplTypeIcon'} style={{ fontSize: '24px', color: 'blue' }} />}
                                onClick={() => {
                                    if (rowData.isActive) {
                                        openFormWithData(rowData);
                                    } else {
                                        message.error('You Cannot Edit Deactivated Uom');
                                    }
                                }}
                                style={{ color: 'black', fontSize: '12px' }}
                            >
                                Edit
                            </Menu.Item>

                            <Menu.Item key="2">

                                <Popconfirm onConfirm={e => { deleteUom(rowData); }}
                                    title={
                                        rowData.isActive
                                            ? 'Are you sure to Deactivate UOM ?'
                                            : 'Are you sure to Activate UOM ?'
                                    }
                                >
                                    <Switch size="default"
                                        className={rowData.isActive ? 'toggle-activated' : 'toggle-deactivated'}
                                        checkedChildren={<RightSquareOutlined type="check" />}
                                        unCheckedChildren={<RightSquareOutlined type="close" />}
                                        checked={rowData.isActive}
                                    />

                                </Popconfirm>

                                <span>Security Check</span>
                            </Menu.Item>
                        </Menu>
                    }
                    trigger={['click']}
                >
                    <a onClick={e => e.preventDefault()}><MoreOutlined style={{ fontSize: '25px', color: '#1890ff' }} /></a>
                </Dropdown>
            ),
        }
    ]

    const updateUom = (warehouse: CreateUomDto) => {
        const authdata = JSON.parse(localStorage.getItem('authUser'))
        warehouse.updatedUser = authdata?.user?.userName
        console.log(warehouse.updatedUser)
        service.updateUom(warehouse).then(res => {
            if (res.status) {
                message.success('Updated Successfully');
                setDrawerVisible(false);
                getAllUom()

            } else {
                message.error(res.internalMessage);

            }
        }).catch(err => {
            message.error(err.message);
        })
    }

    return (
        <Card
            title={
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-start', gap: '8px' }}>
                    <BankOutlined style={{ fontSize: '24px', color: 'white' }} />
                    <span style={{ color: 'white', fontWeight: 'bold' }}>UOM Data</span>
                </div>

            }
            extra={
                (
                    <Link to="/uom-form">
                        <span style={{ color: "white" }}>
                            <Button>Create </Button>{" "}
                        </span>
                    </Link>
                )
            }

            headStyle={{ backgroundColor: '#047595', color: 'white' }}>
            <Table
                columns={columnsSkelton}
                dataSource={responseData}
                pagination={{
                    current: page,
                    pageSize: pageSize,
                    onChange: (current, size) => {
                        setPage(current);
                        setPageSize(size);
                    },
                    showSizeChanger: true,
                }}
                rowKey={(record) => record.id}
            />
            <Drawer bodyStyle={{ paddingBottom: 80 }} title='Update' width={window.innerWidth > 768 ? '80%' : '85%'}
                onClose={closeDrawer} visible={drawerVisible} closable={true}>
                <Card headStyle={{ textAlign: 'center', fontWeight: 500, fontSize: 16 }} size='small'>
                    <UomForm key={Date.now()}
                        updateDetails={updateUom}
                        isUpdate={true}
                        uomData={selectedUom}
                        closeForm={closeDrawer} />
                </Card>
            </Drawer>
        </Card>
    );
}

export default UomGrid;