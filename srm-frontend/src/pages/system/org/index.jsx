import React, { useEffect, useMemo, useState } from "react";
import {
  Breadcrumb,
  Button,
  Card,
  Col,
  Drawer,
  Empty,
  Grid,
  Input,
  Modal,
  Row,
  Select,
  Space,
  Tag,
  Typography,
  message,
} from "antd";
import {
  ApartmentOutlined,
  DeleteOutlined,
  EditOutlined,
  EyeOutlined,
  PlusOutlined,
  ReloadOutlined,
  SearchOutlined,
  SisternodeOutlined,
} from "@ant-design/icons";
import { ResponsiveList } from "../../../components/ResponsiveList";
import { OrgFormDrawer } from "./formDrawer";
import {
  collectOrgIds,
  createOrg,
  deleteOrg,
  flattenOrgTree,
  getOrgTree,
  updateOrg,
} from "./api";

const { Text, Title } = Typography;
const CITY_LABELS = { A: "集团", B: "总部", C: "公司", D: "区域", E: "大区", F: "工厂", G: "工厂部门", H: "其他" };
const LEVEL_LABELS = { 1: "I", 2: "II", 3: "III", 4: "IV" };

export const OrganizationPage = () => {
  const screens = Grid.useBreakpoint();
  const [keyword, setKeyword] = useState("");
  const [orgCity, setOrgCity] = useState();
  const [state, setState] = useState();
  const [query, setQuery] = useState({});
  const [treeData, setTreeData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [usingMock, setUsingMock] = useState(false);
  const [selectedRow, setSelectedRow] = useState(null);
  const [expandedKeys, setExpandedKeys] = useState([]);
  const [formOpen, setFormOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [parentId, setParentId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [membersOpen, setMembersOpen] = useState(false);

  const loadTree = async () => {
    setLoading(true);
    try {
      const result = await getOrgTree(query);
      setTreeData(result.data || []);
      setUsingMock(Boolean(result.mock));
      setSelectedRow(null);
      // 3500+ 节点默认收起根节点；仅在用户输入搜索条件时自动展开全部命中路径
      const hasFilter = Boolean(query.keyword || query.orgCity || query.state);
      setExpandedKeys(hasFilter ? collectOrgIds(result.data || []) : []);
    } catch (error) {
      message.error(error?.message || "组织机构加载失败");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTree();
  }, [query, refreshKey]);

  const flatRows = useMemo(() => flattenOrgTree(treeData), [treeData]);
  const total = flatRows.length;

  const handleSearch = () => {
    setQuery({ keyword: keyword.trim(), orgCity, state });
  };

  const handleReset = () => {
    setKeyword("");
    setOrgCity(undefined);
    setState(undefined);
    setQuery({});
  };

  const openCreate = (parent = null) => {
    setEditingRecord(null);
    setParentId(parent?.orgId || null);
    setFormOpen(true);
  };

  const openEdit = (record = selectedRow) => {
    if (!record) {
      message.warning("请先选中一条组织机构记录");
      return;
    }
    setEditingRecord(record);
    setParentId(null);
    setFormOpen(true);
  };

  const saveOrganization = async (values) => {
    setSaving(true);
    try {
      const result = editingRecord
        ? await updateOrg(editingRecord.orgId, values)
        : await createOrg(values);
      setUsingMock(Boolean(result.mock));
      setFormOpen(false);
      message.success(editingRecord ? "组织机构修改成功" : "组织机构新增成功");
      setRefreshKey((value) => value + 1);
    } catch (error) {
      message.error(error?.message || "组织机构保存失败");
    } finally {
      setSaving(false);
    }
  };

  const removeOrganization = (record = selectedRow) => {
    if (!record) {
      message.warning("请先选中一条组织机构记录");
      return;
    }
    Modal.confirm({
      title: "删除组织机构",
      content: `确认停用「${record.orgName}（${record.orgCode}）」吗？存在下级组织时无法删除。`,
      okText: "确认删除",
      cancelText: "取消",
      okButtonProps: { danger: true },
      onOk: async () => {
        try {
          const result = await deleteOrg(record.orgId);
          setUsingMock(Boolean(result.mock));
          message.success("组织机构删除成功");
          setRefreshKey((value) => value + 1);
        } catch (error) {
          message.error(error?.message || "组织机构删除失败");
        }
      },
    });
  };

  const columns = [
    {
      title: "组织名称",
      dataIndex: "orgName",
      width: 260,
      render: (value, record) => <Space size={8}><ApartmentOutlined style={{ color: "#2563eb" }} /><Text strong>{value}</Text>{record.shortName && <Text type="secondary">({record.shortName})</Text>}</Space>,
    },
    { title: "组织编码", dataIndex: "orgCode", width: 180, render: (value) => <Text code>{value}</Text> },
    { title: "组织等级", dataIndex: "orgLevel", width: 100, render: (value) => <Tag color="blue">{LEVEL_LABELS[value] || value || "-"}</Tag> },
    { title: "组织性质", dataIndex: "orgCity", width: 130, render: (value) => CITY_LABELS[value] ? `${CITY_LABELS[value]}（${value}）` : value || "-" },
    { title: "主要负责人", dataIndex: "leaderPerson", width: 130, render: (value, record) => record.leaderName || value || "-" },
    { title: "成本中心", dataIndex: "costCenter", width: 140, render: (value) => value || "-" },
    { title: "状态", dataIndex: "state", width: 90, render: (value) => <Tag color={value === "1" ? "success" : "error"}>{value === "1" ? "有效" : "无效"}</Tag> },
    { title: "操作", key: "action", fixed: "right", width: 250, render: (_, record) => <Space size={4}>
      <Button type="link" size="small" icon={<PlusOutlined />} onClick={(event) => { event.stopPropagation(); openCreate(record); }}>新增下级</Button>
      <Button type="link" size="small" icon={<EditOutlined />} onClick={(event) => { event.stopPropagation(); openEdit(record); }}>修改</Button>
      <Button type="link" danger size="small" icon={<DeleteOutlined />} onClick={(event) => { event.stopPropagation(); removeOrganization(record); }}>删除</Button>
    </Space> },
  ];

  const renderMobileCard = (record) => (
    <Card
      size="small"
      hoverable
      onClick={() => setSelectedRow((current) => current?.orgId === record.orgId ? null : record)}
      style={{ marginLeft: record.level * 12, borderColor: selectedRow?.orgId === record.orgId ? "#2563eb" : undefined }}
    >
      <Space direction="vertical" size={8} style={{ width: "100%" }}>
        <Space style={{ width: "100%", justifyContent: "space-between" }}>
          <Text strong>{record.orgName}</Text>
          <Tag color={record.state === "1" ? "success" : "error"}>{record.state === "1" ? "有效" : "无效"}</Tag>
        </Space>
        <Text code>{record.orgCode}</Text>
        <Text type="secondary">{CITY_LABELS[record.orgCity] || "-"} · 等级 {LEVEL_LABELS[record.orgLevel] || record.orgLevel || "-"}</Text>
        <Text type="secondary">负责人：{record.leaderName || record.leaderPerson || "-"}　成本中心：{record.costCenter || "-"}</Text>
        <Space wrap>
          <Button type="link" size="small" icon={<PlusOutlined />} onClick={(event) => { event.stopPropagation(); openCreate(record); }}>新增下级</Button>
          <Button type="link" size="small" icon={<EditOutlined />} onClick={(event) => { event.stopPropagation(); openEdit(record); }}>修改</Button>
          <Button type="link" danger size="small" icon={<DeleteOutlined />} onClick={(event) => { event.stopPropagation(); removeOrganization(record); }}>删除</Button>
        </Space>
      </Space>
    </Card>
  );

  return (
    <Space direction="vertical" size={16} style={{ width: "100%" }}>
      <Row justify="space-between" align="bottom" gutter={[16, 16]}>
        <Col>
          <Breadcrumb items={[{ title: "系统管理" }, { title: "组织机构" }]} />
          <Space align="center" size={10} style={{ marginTop: 10 }}>
            <Title level={3} style={{ margin: 0 }}>组织机构</Title>
            <Tag bordered={false} color={usingMock ? "gold" : "blue"}>{usingMock ? "Mock 演示数据" : "直连 SRM sp_org 表"}</Tag>
            <Tag bordered={false} color="blue">共 {total} 个节点</Tag>
          </Space>
        </Col>
        <Col><Button icon={<ReloadOutlined />} onClick={() => setRefreshKey((value) => value + 1)}>刷新</Button></Col>
      </Row>

      <Card bordered={false} size="small" style={{ borderRadius: 12, boxShadow: "0 2px 10px rgba(15, 23, 42, 0.04)" }}>
        <Row gutter={[12, 12]} align="middle">
          <Col xs={24} sm={12} md={7}><Input allowClear placeholder="组织编码 / 名称" value={keyword} onChange={(event) => setKeyword(event.target.value)} onPressEnter={handleSearch} /></Col>
          <Col xs={24} sm={12} md={5}><Select allowClear style={{ width: "100%" }} placeholder="组织性质" value={orgCity} onChange={setOrgCity} options={Object.entries(CITY_LABELS).map(([value, label]) => ({ value, label: `${label}（${value}）` }))} /></Col>
          <Col xs={24} sm={12} md={4}><Select allowClear style={{ width: "100%" }} placeholder="状态" value={state} onChange={setState} options={[{ value: "1", label: "有效" }, { value: "0", label: "无效" }]} /></Col>
          <Col xs={24} md={8}><Space wrap><Button type="primary" icon={<SearchOutlined />} onClick={handleSearch}>查询</Button><Button onClick={handleReset}>重置</Button><Button icon={<SisternodeOutlined />} onClick={() => setExpandedKeys(collectOrgIds(treeData))}>全部展开</Button><Button onClick={() => setExpandedKeys([])}>全部折叠</Button></Space></Col>
        </Row>
      </Card>

      <Card bordered={false} style={{ borderRadius: 12, boxShadow: "0 2px 10px rgba(15, 23, 42, 0.04)" }}>
        <Space wrap size={8} style={{ marginBottom: 14 }}>
          <Button type="primary" icon={<PlusOutlined />} onClick={() => openCreate()}>新增组织</Button>
          <Button icon={<PlusOutlined />} disabled={!selectedRow} onClick={() => openCreate(selectedRow)}>新增下级</Button>
          <Button icon={<EditOutlined />} disabled={!selectedRow} onClick={() => openEdit()}>修改</Button>
          <Button danger icon={<DeleteOutlined />} disabled={!selectedRow} onClick={() => removeOrganization()}>删除</Button>
          <Button icon={<EyeOutlined />} disabled={!selectedRow} onClick={() => setMembersOpen(true)}>查看成员</Button>
        </Space>
        <ResponsiveList
          rowKey="orgId"
          dataSource={treeData}
          mobileDataSource={flatRows}
          columns={columns}
          loading={loading}
          virtual
          scroll={{ x: 1340, y: 580 }}
          onRow={(record) => ({
            style: { cursor: "pointer" },
            onClick: (event) => {
              if (event.target.closest("button, a, .ant-radio-wrapper, .ant-table-row-expand-icon")) return;
              setSelectedRow((current) => current?.orgId === record.orgId ? null : record);
            },
          })}
          rowSelection={{ type: "radio", selectedRowKeys: selectedRow ? [selectedRow.orgId] : [], onChange: (keys) => setSelectedRow(flatRows.find((item) => item.orgId === keys[0]) || null) }}
          expandable={{ expandedRowKeys: expandedKeys, onExpandedRowsChange: (keys) => setExpandedKeys(keys) }}
          renderMobileCard={renderMobileCard}
        />
      </Card>

      <OrgFormDrawer open={formOpen} record={editingRecord} parentId={parentId} treeData={treeData} loading={saving} onClose={() => setFormOpen(false)} onSubmit={saveOrganization} />
      <Drawer title={`${selectedRow?.orgName || "组织机构"} - 成员`} open={membersOpen} onClose={() => setMembersOpen(false)} width={screens.md ? 520 : "100%"}>
        <Empty description="用户管理模块迁移完成后，将在此展示该组织的员工列表" />
      </Drawer>
    </Space>
  );
};
