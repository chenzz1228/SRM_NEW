import React, { useEffect, useState } from "react";
import {
  Button,
  Card,
  Drawer,
  Empty,
  Form,
  Grid,
  Input,
  Modal,
  Select,
  Space,
  Tag,
  Typography,
  message,
} from "antd";
import {
  DeleteOutlined,
  EditOutlined,
  PlusOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import { ResponsiveList } from "../../../components/ResponsiveList";
import { dictStore } from "../../../stores/dictStore";
import {
  createDictItem,
  deleteDictItem,
  listDictItems,
  updateDictItem,
} from "./api";

const { Text } = Typography;
const { useBreakpoint } = Grid;

function formatTime(value) {
  if (!value) return "-";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleString("zh-CN", { hour12: false });
}

const ItemForm = ({ open, record, loading, onCancel, onSubmit }) => {
  const [form] = Form.useForm();

  useEffect(() => {
    if (!open) return;
    form.setFieldsValue({
      itemCode: record?.itemCode || "",
      itemName: record?.itemName || "",
      enName: record?.enName || "",
      itemValue: record?.itemValue || "",
      itemDescription: record?.itemDescription || "",
      remark: record?.remark || "",
      itemState: record?.itemState === "1" ? "1" : "U",
    });
  }, [form, open, record]);

  return (
    <Modal
      title={record ? "编辑字典条目" : "新增字典条目"}
      open={open}
      onCancel={onCancel}
      onOk={() => form.submit()}
      confirmLoading={loading}
      destroyOnClose
      width={560}
    >
      <Form form={form} layout="vertical" onFinish={onSubmit}>
        <Form.Item name="itemCode" label="字典编码">
          <Input placeholder="请输入字典编码" maxLength={100} />
        </Form.Item>
        <Form.Item
          name="itemName"
          label="字典名称"
          rules={[{ required: true, message: "请输入字典名称" }]}
        >
          <Input placeholder="请输入字典名称" maxLength={200} />
        </Form.Item>
        <Form.Item name="enName" label="英文名称">
          <Input placeholder="请输入英文名称" maxLength={200} />
        </Form.Item>
        <Form.Item
          name="itemValue"
          label="字典值"
          rules={[{ required: true, message: "请输入字典值" }]}
        >
          <Input placeholder="请输入字典值" maxLength={100} />
        </Form.Item>
        <Form.Item name="itemDescription" label="描述">
          <Input.TextArea rows={3} placeholder="请输入描述" maxLength={500} />
        </Form.Item>
        <Form.Item name="remark" label="备注">
          <Input.TextArea rows={3} placeholder="请输入备注" maxLength={500} />
        </Form.Item>
        {record && (
          <Form.Item name="itemState" label="状态">
            <Select options={[{ value: "U", label: "有效（U）" }, { value: "1", label: "有效（1）" }]} />
          </Form.Item>
        )}
      </Form>
    </Modal>
  );
};

export const ItemDrawer = ({ open, type, onClose, onChanged }) => {
  const screens = useBreakpoint();
  const [items, setItems] = useState([]);
  const [keyword, setKeyword] = useState("");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [isMock, setIsMock] = useState(false);

  const loadItems = async (nextKeyword = query) => {
    if (!type) return;
    setLoading(true);
    try {
      const result = await listDictItems(type.dictTypeId, nextKeyword);
      setItems(result.data || []);
      setIsMock(result.mock);
    } catch (error) {
      message.error(error?.message || "字典条目加载失败");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!open || !type) return;
    setKeyword("");
    setQuery("");
    setEditingItem(null);
    loadItems("");
  }, [open, type]);

  const saveItem = async (values) => {
    setSaving(true);
    try {
      const result = editingItem
        ? await updateDictItem(editingItem.itemId, values)
        : await createDictItem(type.dictTypeId, values);
      await dictStore.clearCache(type.dictTypeValue);
      setIsMock(result.mock);
      setFormOpen(false);
      message.success(editingItem ? "字典条目修改成功" : "字典条目新增成功");
      await loadItems();
      onChanged?.();
    } catch (error) {
      message.error(error?.message || "字典条目保存失败");
    } finally {
      setSaving(false);
    }
  };

  const removeItem = (record) => {
    Modal.confirm({
      title: "删除字典条目",
      content: `确认删除「${record.itemName}（${record.itemValue}）」吗？`,
      okText: "确认删除",
      cancelText: "取消",
      okButtonProps: { danger: true },
      onOk: async () => {
        try {
          const result = await deleteDictItem(record.itemId);
          await dictStore.clearCache(type.dictTypeValue);
          setIsMock(result.mock);
          message.success("字典条目删除成功");
          await loadItems();
          onChanged?.();
        } catch (error) {
          message.error(error?.message || "字典条目删除失败");
        }
      },
    });
  };

  const columns = [
    { title: "字典编码", dataIndex: "itemCode", width: 130, render: (value) => value || "-" },
    { title: "字典名称", dataIndex: "itemName", width: 160, render: (value) => <Text strong>{value}</Text> },
    { title: "英文名称", dataIndex: "enName", width: 160, render: (value) => value || "-" },
    { title: "字典值", dataIndex: "itemValue", width: 130, render: (value) => <Text code>{value}</Text> },
    { title: "描述", dataIndex: "itemDescription", ellipsis: true, render: (value) => value || "-" },
    { title: "备注", dataIndex: "remark", ellipsis: true, render: (value) => value || "-" },
    { title: "状态", dataIndex: "itemState", width: 90, render: (value) => <Tag color={value === "D" ? "error" : "success"}>{value === "D" ? "删除" : "有效"}</Tag> },
    { title: "最后修改时间", dataIndex: "lastModify", width: 180, render: formatTime },
    {
      title: "操作",
      key: "action",
      fixed: "right",
      width: 140,
      render: (_, record) => (
        <Space size={4}>
          <Button type="link" size="small" icon={<EditOutlined />} onClick={() => { setEditingItem(record); setFormOpen(true); }}>编辑</Button>
          <Button type="link" danger size="small" icon={<DeleteOutlined />} onClick={() => removeItem(record)}>删除</Button>
        </Space>
      ),
    },
  ];

  const renderMobileCard = (record) => (
    <Card size="small" hoverable>
      <Space direction="vertical" size={8} style={{ width: "100%" }}>
        <Space style={{ width: "100%", justifyContent: "space-between" }}>
          <Text strong>{record.itemName}</Text>
          <Tag color={record.itemState === "D" ? "error" : "success"}>
            {record.itemState === "D" ? "删除" : "有效"}
          </Tag>
        </Space>
        <Text type="secondary">字典值：{record.itemValue}</Text>
        <Text type="secondary">编码：{record.itemCode || "-"}</Text>
        <Text type="secondary">英文名称：{record.enName || "-"}</Text>
        <Space>
          <Button type="link" size="small" icon={<EditOutlined />} onClick={() => { setEditingItem(record); setFormOpen(true); }}>编辑</Button>
          <Button type="link" danger size="small" icon={<DeleteOutlined />} onClick={() => removeItem(record)}>删除</Button>
        </Space>
      </Space>
    </Card>
  );

  return (
    <Drawer
      title={
        <Space>
          <span>{type?.dictTypeName || "字典条目"}</span>
          <Tag bordered={false} color={isMock ? "gold" : "blue"}>{isMock ? "Mock 演示数据" : "直连 SRM 字典表"}</Tag>
        </Space>
      }
      open={open}
      onClose={onClose}
      width={screens.md ? 1180 : "100%"}
      styles={{ body: { padding: 16, overflowX: "hidden" } }}
      destroyOnClose
    >
      <Space direction="vertical" size={12} style={{ width: "100%" }}>
        <Space wrap>
          <Input
            allowClear
            prefix={<SearchOutlined />}
            placeholder="搜索编码、名称、英文名称或字典值"
            value={keyword}
            style={{ width: screens.md ? 360 : "min(100%, 320px)" }}
            onChange={(event) => setKeyword(event.target.value)}
            onPressEnter={() => { setQuery(keyword.trim()); loadItems(keyword.trim()); }}
          />
          <Button type="primary" icon={<SearchOutlined />} onClick={() => { setQuery(keyword.trim()); loadItems(keyword.trim()); }}>查询</Button>
          <Button icon={<PlusOutlined />} onClick={() => { setEditingItem(null); setFormOpen(true); }}>新增条目</Button>
        </Space>
        <ResponsiveList
          rowKey="itemId"
          dataSource={items}
          columns={columns}
          loading={loading}
          renderMobileCard={renderMobileCard}
        />
        {!loading && items.length === 0 && <Empty description="暂无字典条目" />}
      </Space>
      <ItemForm
        open={formOpen}
        record={editingItem}
        loading={saving}
        onCancel={() => setFormOpen(false)}
        onSubmit={saveItem}
      />
    </Drawer>
  );
};
