import React, { useMemo, useState } from "react";
import {
  useCreate,
  useDelete,
  useList,
  useUpdate,
} from "@refinedev/core";
import {
  Button,
  Card,
  Col,
  Divider,
  Input,
  Popconfirm,
  Row,
  Select,
  Space,
  Statistic,
  Tag,
  Typography,
  message,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import {
  DeleteOutlined,
  EditOutlined,
  PlusOutlined,
  ReloadOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import { ResponsiveList } from "../../components/ResponsiveList";
import {
  isUsingMockBackend,
  type PurchaseOrder,
} from "../../providers/dataProvider";
import { OrderFormDrawer } from "./form";

const { Text, Title } = Typography;

const STATUS_MAP: Record<
  PurchaseOrder["status"],
  { label: string; color: string }
> = {
  DRAFT: { label: "草稿", color: "default" },
  PENDING: { label: "审批中", color: "processing" },
  APPROVED: { label: "已审批", color: "success" },
  CONFIRMED: { label: "已确认", color: "cyan" },
};

export const OrderListPage: React.FC = () => {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [keyword, setKeyword] = useState("");
  const [status, setStatus] = useState<string | undefined>(undefined);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<PurchaseOrder | null>(null);

  const { data, isLoading, refetch } = useList<PurchaseOrder>({
    resource: "orders",
    pagination: { current: page, pageSize },
    filters: [
      { field: "keyword", operator: "contains", value: keyword },
      { field: "status", operator: "eq", value: status },
    ],
  });

  const { mutate: createOrder, isLoading: creating } = useCreate();
  const { mutate: updateOrder, isLoading: updating } = useUpdate();
  const { mutate: deleteOrder } = useDelete();

  const summary = useMemo(() => {
    const rows = data?.data ?? [];
    const totalAmount = rows.reduce(
      (sum, item) => sum + Number(item.taxAmount || 0),
      0
    );
    const pendingCount = rows.filter((r) => r.status === "PENDING").length;
    return { totalAmount, pendingCount };
  }, [data?.data]);

  const handleOpenCreate = () => {
    setEditingRecord(null);
    setDrawerOpen(true);
  };

  const handleOpenEdit = (record: PurchaseOrder) => {
    setEditingRecord(record);
    setDrawerOpen(true);
  };

  const handleDelete = (id: number) => {
    deleteOrder(
      { resource: "orders", id },
      {
        onSuccess: () => {
          message.success("已删除");
          refetch();
        },
      }
    );
  };

  const handleSubmit = (values: Partial<PurchaseOrder>) => {
    if (editingRecord) {
      updateOrder(
        { resource: "orders", id: editingRecord.id, values },
        {
          onSuccess: () => {
            message.success("更新成功");
            setDrawerOpen(false);
            refetch();
          },
        }
      );
    } else {
      createOrder(
        { resource: "orders", values },
        {
          onSuccess: () => {
            message.success("创建成功");
            setDrawerOpen(false);
            refetch();
          },
        }
      );
    }
  };

  const columns: ColumnsType<PurchaseOrder> = [
    {
      title: "订单编号",
      dataIndex: "orderNo",
      fixed: "left",
      width: 155,
      render: (val) => (
        <Text strong style={{ color: "#2563eb" }}>
          {val}
        </Text>
      ),
    },
    {
      title: "状态",
      dataIndex: "status",
      width: 100,
      render: (val: PurchaseOrder["status"]) => {
        const cfg = STATUS_MAP[val] || { label: val, color: "default" };
        return (
          <Tag bordered={false} color={cfg.color}>
            {cfg.label}
          </Tag>
        );
      },
    },
    {
      title: "供应商名称",
      dataIndex: "supplierName",
      width: 240,
      render: (val, r) => (
        <div>
          <div style={{ fontWeight: 500 }}>{val}</div>
          <Text type="secondary" style={{ fontSize: 12 }}>
            {r.supplierCode}
          </Text>
        </div>
      ),
    },
    {
      title: "采购组",
      dataIndex: "purchaseGroup",
      width: 120,
    },
    {
      title: "含税金额",
      dataIndex: "taxAmount",
      align: "right",
      width: 150,
      render: (val: number, r) => (
        <Text strong>
          {r.currency === "CNY" ? "¥" : `${r.currency} `}
          {Number(val || 0).toLocaleString("zh-CN", {
            minimumFractionDigits: 2,
          })}
        </Text>
      ),
    },
    {
      title: "采购员",
      dataIndex: "buyer",
      width: 100,
    },
    {
      title: "期望交期",
      dataIndex: "deliveryDate",
      width: 120,
    },
    {
      title: "操作",
      key: "actions",
      fixed: "right",
      width: 140,
      render: (_, record) => (
        <Space size={4}>
          <Button
            type="link"
            size="small"
            icon={<EditOutlined />}
            onClick={() => handleOpenEdit(record)}
          >
            编辑
          </Button>
          <Popconfirm
            title="确认删除该采购订单？"
            onConfirm={() => handleDelete(record.id)}
          >
            <Button type="link" size="small" danger icon={<DeleteOutlined />}>
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <Space direction="vertical" size={16} style={{ width: "100%" }}>
      <Row justify="space-between" align="middle" gutter={[12, 12]}>
        <Col>
          <Space align="center" wrap>
            <Title level={4} style={{ margin: 0 }}>
              采购订单管理
            </Title>
            <Tag bordered={false} color={isUsingMockBackend ? "gold" : "green"}>
              {isUsingMockBackend ? "前端 Mock 演示数据" : "Java 21 实时接口"}
            </Tag>
          </Space>
        </Col>
        <Col>
          <Space>
            <Button icon={<ReloadOutlined />} onClick={() => refetch()}>
              刷新
            </Button>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={handleOpenCreate}
            >
              新建订单
            </Button>
          </Space>
        </Col>
      </Row>

      {/* 顶部轻量化业务汇总条 */}
      <Row gutter={[12, 12]}>
        <Col xs={12} sm={8}>
          <Card
            bordered={false}
            size="small"
            style={{
              borderRadius: 10,
              boxShadow: "0 2px 8px rgba(15, 23, 42, 0.04)",
            }}
          >
            <Statistic title="当前筛选单据数" value={data?.total ?? 0} suffix="单" />
          </Card>
        </Col>
        <Col xs={12} sm={8}>
          <Card
            bordered={false}
            size="small"
            style={{
              borderRadius: 10,
              boxShadow: "0 2px 8px rgba(15, 23, 42, 0.04)",
            }}
          >
            <Statistic
              title="本页审批中"
              value={summary.pendingCount}
              suffix="单"
              valueStyle={{ color: "#d97706" }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card
            bordered={false}
            size="small"
            style={{
              borderRadius: 10,
              boxShadow: "0 2px 8px rgba(15, 23, 42, 0.04)",
            }}
          >
            <Statistic
              title="本页含税金额合计"
              value={summary.totalAmount}
              precision={2}
              prefix="¥"
              valueStyle={{ color: "#2563eb" }}
            />
          </Card>
        </Col>
      </Row>

      {/* 搜索与表格一体化商业卡片 */}
      <Card
        bordered={false}
        style={{
          borderRadius: 12,
          boxShadow: "0 2px 10px rgba(15, 23, 42, 0.04)",
        }}
      >
        <Row gutter={[12, 12]} style={{ marginBottom: 16 }}>
          <Col xs={24} sm={12} md={8}>
            <Input
              allowClear
              prefix={<SearchOutlined style={{ color: "#94a3b8" }} />}
              placeholder="搜索订单号 / 供应商名称 / 编码"
              value={keyword}
              onChange={(e) => {
                setKeyword(e.target.value);
                setPage(1);
              }}
            />
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Select
              allowClear
              style={{ width: "100%" }}
              placeholder="按订单状态筛选"
              value={status}
              onChange={(val) => {
                setStatus(val);
                setPage(1);
              }}
              options={[
                { label: "草稿", value: "DRAFT" },
                { label: "审批中", value: "PENDING" },
                { label: "已审批", value: "APPROVED" },
                { label: "已确认", value: "CONFIRMED" },
              ]}
            />
          </Col>
        </Row>

        <ResponsiveList<PurchaseOrder>
          dataSource={data?.data ?? []}
          loading={isLoading}
          columns={columns}
          pagination={{
            current: page,
            pageSize,
            total: data?.total ?? 0,
            onChange: (p, ps) => {
              setPage(p);
              setPageSize(ps);
            },
          }}
          renderMobileCard={(record) => {
            const cfg = STATUS_MAP[record.status] || {
              label: record.status,
              color: "default",
            };
            return (
              <Card
                size="small"
                hoverable
                style={{
                  borderRadius: 12,
                  border: "1px solid rgba(148, 163, 184, 0.25)",
                }}
              >
                <Row justify="space-between" align="middle">
                  <Text strong style={{ fontSize: 15, color: "#2563eb" }}>
                    {record.orderNo}
                  </Text>
                  <Tag bordered={false} color={cfg.color}>
                    {cfg.label}
                  </Tag>
                </Row>
                <div style={{ marginTop: 8, fontWeight: 500 }}>
                  {record.supplierName}
                </div>
                <Row
                  justify="space-between"
                  style={{ marginTop: 8, fontSize: 13 }}
                >
                  <Text type="secondary">
                    {record.purchaseGroup} · {record.buyer}
                  </Text>
                  <Text strong style={{ color: "#2563eb", fontSize: 15 }}>
                    ¥
                    {Number(record.taxAmount || 0).toLocaleString("zh-CN", {
                      minimumFractionDigits: 2,
                    })}
                  </Text>
                </Row>
                <Divider style={{ margin: "10px 0" }} />
                <Row justify="space-between" align="middle">
                  <Text type="secondary" style={{ fontSize: 12 }}>
                    交期：{record.deliveryDate}
                  </Text>
                  <Space size={8}>
                    <Button
                      size="small"
                      icon={<EditOutlined />}
                      onClick={() => handleOpenEdit(record)}
                    >
                      编辑
                    </Button>
                    <Popconfirm
                      title="确认删除该订单？"
                      onConfirm={() => handleDelete(record.id)}
                    >
                      <Button size="small" danger icon={<DeleteOutlined />}>
                        删除
                      </Button>
                    </Popconfirm>
                  </Space>
                </Row>
              </Card>
            );
          }}
        />
      </Card>

      <OrderFormDrawer
        open={drawerOpen}
        editingRecord={editingRecord}
        submitting={creating || updating}
        onClose={() => setDrawerOpen(false)}
        onSubmit={handleSubmit}
      />
    </Space>
  );
};
