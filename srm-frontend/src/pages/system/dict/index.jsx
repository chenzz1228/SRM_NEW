import React, { useEffect, useState } from "react";
import {
  Breadcrumb,
  Button,
  Card,
  Col,
  Input,
  Modal,
  Row,
  Space,
  Tag,
  Typography,
  message,
} from "antd";
import {
  BookOutlined,
  DeleteOutlined,
  EditOutlined,
  PlusOutlined,
  ReloadOutlined,
  SearchOutlined,
  SettingOutlined,
} from "@ant-design/icons";
import { ResponsiveList } from "../../../components/ResponsiveList";
import { dictStore } from "../../../stores/dictStore";
import {
  createDictType,
  deleteDictType,
  listDictTypes,
  updateDictType,
} from "./api";
import { ItemDrawer } from "./itemDrawer";
import { TypeFormDrawer } from "./typeFormDrawer";

const { Text, Title } = Typography;

function formatTime(value) {
  if (!value) return "-";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleString("zh-CN", { hour12: false });
}

export const DictPage = () => {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [searchName, setSearchName] = useState("");
  const [searchValue, setSearchValue] = useState("");
  const [query, setQuery] = useState({ dictTypeName: "", dictTypeValue: "" });
  const [types, setTypes] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [usingMock, setUsingMock] = useState(false);
  const [selectedRow, setSelectedRow] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editingType, setEditingType] = useState(null);
  const [saving, setSaving] = useState(false);
  const [itemType, setItemType] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const loadTypes = async () => {
    setLoading(true);
    try {
      const result = await listDictTypes({ page, pageSize, ...query });
      setTypes(result.data || []);
      setTotal(result.total || 0);
      setUsingMock(Boolean(result.mock));
      setSelectedRow((current) =>
        current && result.data?.some((item) => item.dictTypeId === current.dictTypeId)
          ? current
          : null
      );
    } catch (error) {
      message.error(error?.message || "字典类型加载失败");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTypes();
  }, [page, pageSize, query, refreshKey]);

  const handleSearch = () => {
    setPage(1);
    setSelectedRow(null);
    setQuery({ dictTypeName: searchName.trim(), dictTypeValue: searchValue.trim() });
  };

  const handleReset = () => {
    setSearchName("");
    setSearchValue("");
    setPage(1);
    setSelectedRow(null);
    setQuery({ dictTypeName: "", dictTypeValue: "" });
  };

  const saveType = async (values) => {
    setSaving(true);
    try {
      const result = editingType
        ? await updateDictType(editingType.dictTypeId, values)
        : await createDictType(values);
      if (editingType?.dictTypeValue) {
        await dictStore.clearCache(editingType.dictTypeValue);
      }
      if (result.data?.dictTypeValue) {
        await dictStore.clearCache(result.data.dictTypeValue);
      }
      setFormOpen(false);
      message.success(editingType ? "字典类型修改成功" : "字典类型新增成功");
      setUsingMock(Boolean(result.mock));
      setRefreshKey((value) => value + 1);
    } catch (error) {
      message.error(error?.message || "字典类型保存失败");
    } finally {
      setSaving(false);
    }
  };

  const removeType = (record) => {
    Modal.confirm({
      title: "删除字典类型",
      content: `删除「${record.dictTypeName}（${record.dictTypeValue}）」会同步逻辑删除其下有效条目，确认继续吗？`,
      okText: "确认删除",
      cancelText: "取消",
      okButtonProps: { danger: true },
      onOk: async () => {
        try {
          const result = await deleteDictType(record.dictTypeId);
          await dictStore.clearCache(record.dictTypeValue);
          if (itemType?.dictTypeId === record.dictTypeId) setItemType(null);
          setSelectedRow(null);
          setUsingMock(Boolean(result.mock));
          message.success("字典类型删除成功");
          setRefreshKey((value) => value + 1);
        } catch (error) {
          message.error(error?.message || "字典类型删除失败");
        }
      },
    });
  };

  const toggleRow = (record) => {
    setSelectedRow((current) =>
      current?.dictTypeId === record.dictTypeId ? null : record
    );
  };

  const openEdit = (record = selectedRow) => {
    if (!record) {
      message.warning("请先选中一条字典类型记录");
      return;
    }
    setEditingType(record);
    setFormOpen(true);
  };

  const openItems = (record = selectedRow) => {
    if (!record) {
      message.warning("请先选中一条字典类型记录");
      return;
    }
    setItemType(record);
  };

  const columns = [
    {
      title: "字典类型名",
      dataIndex: "dictTypeName",
      width: 220,
      render: (value, record) => (
        <Space size={8}>
          <BookOutlined style={{ color: "#2563eb" }} />
          <Text strong>{value}</Text>
          {record.itemCount > 0 && <Tag bordered={false} color="blue">{record.itemCount} 项</Tag>}
        </Space>
      ),
    },
    {
      title: "字典类型值",
      dataIndex: "dictTypeValue",
      width: 220,
      render: (value) => <Text code>{value}</Text>,
    },
    { title: "备注", dataIndex: "remark", ellipsis: true, render: (value) => value || <Text type="secondary">-</Text> },
    { title: "最后修改时间", dataIndex: "lastModify", width: 190, render: formatTime },
    {
      title: "操作",
      key: "action",
      fixed: "right",
      width: 250,
      render: (_, record) => (
        <Space size={4}>
          <Button type="link" size="small" icon={<EditOutlined />} onClick={(event) => { event.stopPropagation(); openEdit(record); }}>编辑</Button>
          <Button type="link" size="small" icon={<SettingOutlined />} onClick={(event) => { event.stopPropagation(); openItems(record); }}>维护条目</Button>
          <Button type="link" danger size="small" icon={<DeleteOutlined />} onClick={(event) => { event.stopPropagation(); removeType(record); }}>删除</Button>
        </Space>
      ),
    },
  ];

  const renderMobileCard = (record) => (
    <Card
      size="small"
      hoverable
      onClick={() => toggleRow(record)}
      style={{ borderColor: selectedRow?.dictTypeId === record.dictTypeId ? "#2563eb" : undefined }}
    >
      <Space direction="vertical" size={8} style={{ width: "100%" }}>
        <Space style={{ width: "100%", justifyContent: "space-between" }}>
          <Text strong>{record.dictTypeName}</Text>
          <Tag color="blue">{record.itemCount ?? 0} 项</Tag>
        </Space>
        <Text code>{record.dictTypeValue}</Text>
        <Text type="secondary">{record.remark || "暂无备注"}</Text>
        <Space wrap>
          <Button type="link" size="small" icon={<EditOutlined />} onClick={(event) => { event.stopPropagation(); openEdit(record); }}>编辑</Button>
          <Button type="link" size="small" icon={<SettingOutlined />} onClick={(event) => { event.stopPropagation(); openItems(record); }}>维护条目</Button>
          <Button type="link" danger size="small" icon={<DeleteOutlined />} onClick={(event) => { event.stopPropagation(); removeType(record); }}>删除</Button>
        </Space>
      </Space>
    </Card>
  );

  return (
    <Space direction="vertical" size={16} style={{ width: "100%" }}>
      <Row justify="space-between" align="bottom" gutter={[16, 16]}>
        <Col>
          <Breadcrumb items={[{ title: "系统管理" }, { title: "字典管理" }]} />
          <Space align="center" size={10} style={{ marginTop: 10 }}>
            <Title level={3} style={{ margin: 0 }}>字典管理</Title>
            <Tag bordered={false} color={usingMock ? "gold" : "blue"}>
              {usingMock ? "Mock 演示数据" : "直连 SRM 字典表"}
            </Tag>
            <Tag bordered={false} color="blue">共 {total} 条</Tag>
          </Space>
        </Col>
        <Col>
          <Button icon={<ReloadOutlined />} onClick={() => setRefreshKey((value) => value + 1)}>刷新</Button>
        </Col>
      </Row>

      <Card bordered={false} size="small" style={{ borderRadius: 12, boxShadow: "0 2px 10px rgba(15, 23, 42, 0.04)" }}>
        <Row gutter={[12, 12]} align="middle">
          <Col xs={24} sm={12} md={7}>
            <Input allowClear placeholder="字典类型名" value={searchName} onChange={(event) => setSearchName(event.target.value)} onPressEnter={handleSearch} />
          </Col>
          <Col xs={24} sm={12} md={7}>
            <Input allowClear placeholder="字典类型值" value={searchValue} onChange={(event) => setSearchValue(event.target.value)} onPressEnter={handleSearch} />
          </Col>
          <Col xs={24} md={10}>
            <Space>
              <Button type="primary" icon={<SearchOutlined />} onClick={handleSearch}>查询</Button>
              <Button onClick={handleReset}>重置</Button>
            </Space>
          </Col>
        </Row>
      </Card>

      <Card bordered={false} style={{ borderRadius: 12, boxShadow: "0 2px 10px rgba(15, 23, 42, 0.04)" }}>
        <Space wrap size={8} style={{ marginBottom: 14 }}>
          <Button type="primary" icon={<PlusOutlined />} onClick={() => { setEditingType(null); setFormOpen(true); }}>新增类型</Button>
          <Button icon={<EditOutlined />} disabled={!selectedRow} onClick={() => openEdit()}>编辑</Button>
          <Button icon={<SettingOutlined />} disabled={!selectedRow} onClick={() => openItems()}>维护条目</Button>
          <Button danger icon={<DeleteOutlined />} disabled={!selectedRow} onClick={() => removeType(selectedRow)}>删除</Button>
        </Space>
        <ResponsiveList
          rowKey="dictTypeId"
          dataSource={types}
          columns={columns}
          loading={loading}
          onRow={(record) => ({ onClick: () => toggleRow(record) })}
          rowSelection={{
            type: "radio",
            selectedRowKeys: selectedRow ? [selectedRow.dictTypeId] : [],
            onChange: (keys) => {
              const next = types.find((item) => item.dictTypeId === keys[0]);
              setSelectedRow(next || null);
            },
          }}
          pagination={{
            current: page,
            pageSize,
            total,
            onChange: (nextPage, nextPageSize) => {
              setPage(nextPage);
              setPageSize(nextPageSize);
              setSelectedRow(null);
            },
          }}
          renderMobileCard={renderMobileCard}
        />
      </Card>

      <TypeFormDrawer
        open={formOpen}
        record={editingType}
        loading={saving}
        onClose={() => setFormOpen(false)}
        onSubmit={saveType}
      />
      <ItemDrawer
        open={Boolean(itemType)}
        type={itemType}
        onClose={() => setItemType(null)}
        onChanged={() => setRefreshKey((value) => value + 1)}
      />
    </Space>
  );
};
