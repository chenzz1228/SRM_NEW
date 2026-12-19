import React, { useState } from "react";
import {
  useCreate,
  useDelete,
  useList,
  useUpdate,
} from "@refinedev/core";
import {
  Breadcrumb,
  Button,
  Card,
  Col,
  Divider,
  Input,
  Modal,
  Row,
  Space,
  Tag,
  Tooltip,
  Typography,
  message,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import {
  DeleteOutlined,
  EditOutlined,
  PlusOutlined,
  ReloadOutlined,
  SafetyCertificateOutlined,
  SearchOutlined,
  ShopOutlined,
} from "@ant-design/icons";
import { ResponsiveList } from "../../../components/ResponsiveList";
import {
  isUsingMockBackend,
  type RoleRecord,
} from "../../../providers/dataProvider";
import { RoleFormDrawer } from "./form";
import { RolePermissionDrawer } from "./permissionDrawer";
import { SupplierPermDrawer } from "./supplierPermDrawer";
import { useDicts } from "../../../hooks/useDicts";

const { Text, Title } = Typography;

/** 与老系统 list.js 第 404 行保持一致：内置角色不允许删除 */
const BUILTIN_ROLE_KEYS = new Set([
  "purchaser",
  "supplier",
  "admin",
  "bid_expert",
]);

export const RoleListPage: React.FC = () => {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // 老系统查询条件：角色名称、角色编码、角色描述
  const [searchName, setSearchName] = useState("");
  const [searchRoleKey, setSearchRoleKey] = useState("");
  const [searchDesc, setSearchDesc] = useState("");

  // 触发查询的条件快照
  const [query, setQuery] = useState({ name: "", rolekey: "", description: "" });

  // 表格单选选中行（复刻老 EasyUI DataGrid 单选联动顶部工具栏）
  const [selectedRow, setSelectedRow] = useState<RoleRecord | null>(null);

  const [formOpen, setFormOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<RoleRecord | null>(null);
  const [permState, setPermState] = useState<{
    role: RoleRecord | null;
    menuType: 1 | 2;
  }>({ role: null, menuType: 1 });
  const [supplierPermRole, setSupplierPermRole] = useState<RoleRecord | null>(
    null
  );

  const { data, isLoading, refetch } = useList<RoleRecord>({
    resource: "roles",
    pagination: { current: page, pageSize },
    filters: [
      { field: "name", operator: "contains", value: query.name },
      { field: "rolekey", operator: "contains", value: query.rolekey },
      { field: "description", operator: "contains", value: query.description },
    ],
  });

  const { mutate: createRole, isLoading: creating } = useCreate();
  const { mutate: updateRole, isLoading: updating } = useUpdate();
  const { mutate: deleteRole } = useDelete();
  const { getLabels } = useDicts([
    "supplier_genre",
    "gmp_dept",
    "fgmp_dept",
    "marketing",
  ]);

  const handleSearch = () => {
    setPage(1);
    setSelectedRow(null);
    setQuery({
      name: searchName.trim(),
      rolekey: searchRoleKey.trim(),
      description: searchDesc.trim(),
    });
  };

  const handleReset = () => {
    setSearchName("");
    setSearchRoleKey("");
    setSearchDesc("");
    setPage(1);
    setSelectedRow(null);
    setQuery({ name: "", rolekey: "", description: "" });
  };

  const requireSelected = (row?: RoleRecord | null): RoleRecord | null => {
    const target = row ?? selectedRow;
    if (!target) {
      message.warning("请先选中一条角色记录");
      return null;
    }
    return target;
  };

  const handleOpenCreate = () => {
    setEditingRecord(null);
    setFormOpen(true);
  };

  const handleOpenEdit = (row?: RoleRecord) => {
    const target = requireSelected(row);
    if (!target) return;
    setEditingRecord(target);
    setFormOpen(true);
  };

  const handleDelete = (row?: RoleRecord) => {
    const target = requireSelected(row);
    if (!target) return;

    if (BUILTIN_ROLE_KEYS.has((target.rolekey || "").toLowerCase())) {
      message.warning("内置角色不能删除");
      return;
    }

    Modal.confirm({
      title: "是否删除？",
      content: `确认删除角色「${target.name}（${target.rolekey}）」吗？`,
      okText: "确认删除",
      okButtonProps: { danger: true },
      cancelText: "取消",
      onOk: () => {
        deleteRole(
          { resource: "roles", id: target.id },
          {
            onSuccess: () => {
              message.success("删除成功！");
              if (selectedRow?.id === target.id) setSelectedRow(null);
              refetch();
            },
            onError: (err: any) => {
              message.error(
                err?.message ||
                  "删除失败（如直连测试库，请确认当前账号具备写权限）"
              );
            },
          }
        );
      },
    });
  };

  const handleSubmitForm = (values: Partial<RoleRecord>) => {
    if (editingRecord) {
      updateRole(
        { resource: "roles", id: editingRecord.id, values },
        {
          onSuccess: () => {
            message.success("修改成功");
            setFormOpen(false);
            refetch();
          },
          onError: (err: any) => {
            message.error(
              err?.message ||
                "提交失败（如直连测试库，请确认当前账号具备写权限）"
            );
          },
        }
      );
    } else {
      createRole(
        { resource: "roles", values },
        {
          onSuccess: () => {
            message.success("新增成功");
            setFormOpen(false);
            refetch();
          },
          onError: (err: any) => {
            message.error(
              err?.message ||
                "提交失败（如直连测试库，请确认当前账号具备写权限）"
            );
          },
        }
      );
    }
  };

  const handleSavedSupplierPerm = (values: {
    supplierGenre: string;
    orgCodeGmp: string;
    orgCode: string;
    marketing: string;
  }) => {
    if (supplierPermRole && selectedRow?.id === supplierPermRole.id) {
      setSelectedRow({ ...selectedRow, ...values });
    }
    setSupplierPermRole(null);
    refetch();
  };

  const columns: ColumnsType<RoleRecord> = [
    {
      title: "角色名称",
      dataIndex: "name",
      width: 200,
      sorter: (a, b) => a.name.localeCompare(b.name),
      render: (val, r) => (
        <Space size={6}>
          <Text strong>{val}</Text>
          {BUILTIN_ROLE_KEYS.has((r.rolekey || "").toLowerCase()) && (
            <Tooltip title="系统内置角色，禁止删除">
              <Tag bordered={false} color="blue" style={{ margin: 0, fontSize: 11 }}>
                内置
              </Tag>
            </Tooltip>
          )}
        </Space>
      ),
    },
    {
      title: "角色编码",
      dataIndex: "rolekey",
      width: 210,
      sorter: (a, b) => a.rolekey.localeCompare(b.rolekey),
      render: (val) => <Text code>{val}</Text>,
    },
    {
      title: "角色描述",
      dataIndex: "description",
      ellipsis: true,
      render: (val) => val || <Text type="secondary">-</Text>,
    },
    {
      title: "供应商权限",
      key: "supplierPerm",
      width: 140,
      render: (_, r) => {
        const genres = getLabels("supplier_genre", r.supplierGenre);
        const gmps = getLabels("gmp_dept", r.orgCodeGmp);
        const fgmps = getLabels("fgmp_dept", r.orgCode);
        const mkts = getLabels("marketing", r.marketing);
        const hasPerm =
          genres.length + gmps.length + fgmps.length + mkts.length > 0;
        if (!hasPerm) {
          return (
            <Tag bordered={false} color="default">
              未配置
            </Tag>
          );
        }
        return (
          <Tooltip
            title={
              <div style={{ fontSize: 12 }}>
                {genres.length > 0 && <div>类别：{genres.join("、")}</div>}
                {gmps.length > 0 && <div>GMP：{gmps.join("、")}</div>}
                {fgmps.length > 0 && <div>非GMP：{fgmps.join("、")}</div>}
                {mkts.length > 0 && <div>营销：{mkts.join("、")}</div>}
              </div>
            }
          >
            <Tag bordered={false} color="cyan">
              已配置
            </Tag>
          </Tooltip>
        );
      },
    },
    {
      title: "操作",
      key: "actions",
      width: 140,
      render: (_, record) => (
        <Space size={4}>
          <Button
            type="link"
            size="small"
            icon={<EditOutlined />}
            onClick={(e) => {
              e.stopPropagation();
              handleOpenEdit(record);
            }}
          >
            编辑
          </Button>
          <Button
            type="link"
            size="small"
            icon={<SafetyCertificateOutlined />}
            onClick={(e) => {
              e.stopPropagation();
              setPermState({ role: record, menuType: 1 });
            }}
          >
            权限
          </Button>
        </Space>
      ),
    },
  ];

  const hasSelection = !!selectedRow;

  return (
    <Space direction="vertical" size={16} style={{ width: "100%" }}>
      <Breadcrumb items={[{ title: "系统管理" }, { title: "角色管理" }]} />

      <Row justify="space-between" align="middle" gutter={[12, 12]}>
        <Col>
          <Space align="center" wrap>
            <Title level={4} style={{ margin: 0 }}>
              角色管理
            </Title>
            <Tag bordered={false} color={isUsingMockBackend ? "gold" : "green"}>
              {isUsingMockBackend ? "前端 Mock 演示数据" : "直连 SRM sp_role 表"}
            </Tag>
            <Tag bordered={false} color="blue">
              共 {data?.total ?? 0} 条
            </Tag>
          </Space>
        </Col>
        <Col>
          <Button icon={<ReloadOutlined />} onClick={() => refetch()}>
            刷新
          </Button>
        </Col>
      </Row>

      {/* 老系统查询栏迁移：角色名称 / 角色编码 / 角色描述 */}
      <Card
        bordered={false}
        size="small"
        style={{
          borderRadius: 12,
          boxShadow: "0 2px 10px rgba(15, 23, 42, 0.04)",
        }}
      >
        <Row gutter={[12, 12]} align="middle">
          <Col xs={24} sm={12} md={6}>
            <Input
              allowClear
              placeholder="角色名称"
              value={searchName}
              onChange={(e) => setSearchName(e.target.value)}
              onPressEnter={handleSearch}
            />
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Input
              allowClear
              placeholder="角色编码"
              value={searchRoleKey}
              onChange={(e) => setSearchRoleKey(e.target.value)}
              onPressEnter={handleSearch}
            />
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Input
              allowClear
              placeholder="角色描述"
              value={searchDesc}
              onChange={(e) => setSearchDesc(e.target.value)}
              onPressEnter={handleSearch}
            />
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Space>
              <Button
                type="primary"
                icon={<SearchOutlined />}
                onClick={handleSearch}
              >
                查询
              </Button>
              <Button onClick={handleReset}>重置</Button>
            </Space>
          </Col>
        </Row>
      </Card>

      {/* 完整还原老系统 8 大工具栏 + 表格/企微 H5 自适应卡片 */}
      <Card
        bordered={false}
        style={{
          borderRadius: 12,
          boxShadow: "0 2px 10px rgba(15, 23, 42, 0.04)",
        }}
      >
        <Space wrap size={8} style={{ marginBottom: 14 }}>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={handleOpenCreate}
          >
            新增
          </Button>
          <Button
            icon={<EditOutlined />}
            disabled={!hasSelection}
            onClick={() => handleOpenEdit()}
          >
            编辑
          </Button>
          <Button
            danger
            icon={<DeleteOutlined />}
            disabled={!hasSelection}
            onClick={() => handleDelete()}
          >
            删除
          </Button>
          <Divider type="vertical" />
          <Button
            icon={<SafetyCertificateOutlined />}
            disabled={!hasSelection}
            onClick={() => {
              const t = requireSelected();
              if (t) setPermState({ role: t, menuType: 1 });
            }}
          >
            分配权限
          </Button>
          <Button
            icon={<ShopOutlined />}
            disabled={!hasSelection}
            onClick={() => {
              const t = requireSelected();
              if (t) setSupplierPermRole(t);
            }}
          >
            供应商权限
          </Button>
        </Space>

        <ResponsiveList<RoleRecord>
          dataSource={data?.data ?? []}
          loading={isLoading}
          columns={columns}
          rowSelection={{
            type: "radio",
            selectedRowKeys: selectedRow ? [selectedRow.id] : [],
            onChange: (_, rows) => setSelectedRow(rows[0] ?? null),
          }}
          onRow={(record) => ({
            style: { cursor: "pointer" },
            onClick: (e) => {
              const target = e.target as HTMLElement;
              if (target.closest("button, a, .ant-radio-wrapper")) {
                return;
              }
              setSelectedRow((prev) =>
                prev?.id === record.id ? null : record
              );
            },
          })}
          pagination={{
            current: page,
            pageSize,
            total: data?.total ?? 0,
            onChange: (p, ps) => {
              setPage(p);
              setPageSize(ps);
              setSelectedRow(null);
            },
          }}
          renderMobileCard={(record) => (
            <Card
              size="small"
              hoverable
              style={{
                borderRadius: 12,
                border: "1px solid rgba(148, 163, 184, 0.25)",
              }}
            >
              <Row justify="space-between" align="middle">
                <Text strong style={{ fontSize: 15 }}>
                  {record.name}
                </Text>
                <Tag
                  bordered={false}
                  color={
                    record.supplierGenre ||
                    record.orgCodeGmp ||
                    record.orgCode ||
                    record.marketing
                      ? "cyan"
                      : "default"
                  }
                >
                  {record.supplierGenre ||
                  record.orgCodeGmp ||
                  record.orgCode ||
                  record.marketing
                    ? "已配供应商权限"
                    : "未配供应商权限"}
                </Tag>
              </Row>
              <div style={{ marginTop: 6 }}>
                <Text code>{record.rolekey}</Text>
              </div>
              {record.description && (
                <div style={{ marginTop: 6 }}>
                  <Text type="secondary" style={{ fontSize: 13 }}>
                    {record.description}
                  </Text>
                </div>
              )}
              <Divider style={{ margin: "10px 0" }} />
              <Space wrap size={6}>
                <Button
                  size="small"
                  icon={<EditOutlined />}
                  onClick={() => handleOpenEdit(record)}
                >
                  编辑
                </Button>
                <Button
                  size="small"
                  icon={<SafetyCertificateOutlined />}
                  onClick={() => setPermState({ role: record, menuType: 1 })}
                >
                  分配权限
                </Button>
                <Button
                  size="small"
                  icon={<ShopOutlined />}
                  onClick={() => setSupplierPermRole(record)}
                >
                  供应商权限
                </Button>
                <Button
                  size="small"
                  danger
                  icon={<DeleteOutlined />}
                  onClick={() => handleDelete(record)}
                >
                  删除
                </Button>
              </Space>
            </Card>
          )}
        />
      </Card>

      <RoleFormDrawer
        open={formOpen}
        editingRecord={editingRecord}
        submitting={creating || updating}
        onClose={() => setFormOpen(false)}
        onSubmit={handleSubmitForm}
      />

      <RolePermissionDrawer
        open={!!permState.role}
        role={permState.role}
        menuType={permState.menuType}
        onClose={() => setPermState({ role: null, menuType: 1 })}
      />

      <SupplierPermDrawer
        open={!!supplierPermRole}
        role={supplierPermRole}
        onClose={() => setSupplierPermRole(null)}
        onSaved={handleSavedSupplierPerm}
      />
    </Space>
  );
};
