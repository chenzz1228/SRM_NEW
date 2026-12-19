import React, { useEffect, useMemo, useState } from "react";
import {
  Button,
  Checkbox,
  Drawer,
  Grid,
  Input,
  Space,
  Spin,
  Table,
  Tag,
  Typography,
  message,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import {
  SafetyCertificateOutlined,
  SearchOutlined,
  WechatOutlined,
} from "@ant-design/icons";
import type { RoleRecord } from "../../../providers/dataProvider";

const { Text } = Typography;
const { useBreakpoint } = Grid;

export interface ButtonItem {
  id: number;
  resourceId: number;
  name: string;
  code: string;
}

export interface PermissionTreeNode {
  id: number;
  parentId: number;
  name: string;
  reskey: string;
  buttons: ButtonItem[];
  children?: PermissionTreeNode[];
}

interface PermissionDrawerProps {
  open: boolean;
  role: RoleRecord | null;
  /** 1 = PC 菜单与按钮权限（分配权限），2 = 小程序菜单权限 */
  menuType?: 1 | 2;
  onClose: () => void;
}

const STORAGE_KEY = "srm_role_treegrid_permissions_v1";

/** 后端未启动时的内置演示树（按钮数据提取自 SRM 测试库 sp_buttom 真实记录） */
const MOCK_PC_TREE: PermissionTreeNode[] = [
  {
    id: 1,
    parentId: 0,
    name: "系统管理",
    reskey: "System Set",
    buttons: [],
    children: [
      {
        id: 2,
        parentId: 1,
        name: "用户管理",
        reskey: "用户管理",
        buttons: [
          { id: 47, resourceId: 2, name: "查询", code: "btn_search" },
          { id: 48, resourceId: 2, name: "刷新", code: "btn_reload" },
          { id: 49, resourceId: 2, name: "下载", code: "btn_download" },
        ],
      },
      {
        id: 3,
        parentId: 1,
        name: "角色管理",
        reskey: "角色管理",
        buttons: [
          { id: 1000000512, resourceId: 3, name: "新增", code: "btn_add" },
          { id: 19, resourceId: 3, name: "编辑", code: "btn_edit" },
          { id: 20, resourceId: 3, name: "查看", code: "btn_look" },
          { id: 21, resourceId: 3, name: "删除", code: "btn_remove" },
          { id: 22, resourceId: 3, name: "导出", code: "btn_export" },
          { id: 23, resourceId: 3, name: "审核", code: "btn_examine" },
          { id: 24, resourceId: 3, name: "废弃", code: "btn_discard" },
          { id: 1000000513, resourceId: 3, name: "分配权限", code: "btn_assignAuthority" },
          { id: 1000000514, resourceId: 3, name: "分配指标项", code: "btn_distr" },
          { id: 1000000515, resourceId: 3, name: "分配报表项", code: "btn_report" },
        ],
      },
      {
        id: 151,
        parentId: 1,
        name: "日志管理",
        reskey: "Log Manage",
        buttons: [],
        children: [
          { id: 154, parentId: 151, name: "登录日志", reskey: "system.log.login.index", buttons: [] },
          { id: 1000000485, parentId: 151, name: "操作日志", reskey: "system.log.opt.index", buttons: [] },
          { id: 153, parentId: 151, name: "SAP接口日志", reskey: "system.log.sap.index", buttons: [] },
          { id: 152, parentId: 151, name: "OA接口日志", reskey: "system.log.oa.index", buttons: [] },
          { id: 1000059556, parentId: 151, name: "影像接口日志", reskey: "system.log.ps.index", buttons: [] },
        ],
      },
    ],
  },
];

const MOCK_WECHAT_TREE: PermissionTreeNode[] = [
  { id: 1000000613, parentId: 0, name: "投标管理(采购端)", reskey: "CG_TBGL", buttons: [] },
  { id: 1000000619, parentId: 0, name: "询报价管理(采购端)", reskey: "CG_XBJ", buttons: [] },
  { id: 1000000625, parentId: 0, name: "报价管理(供方)", reskey: "GYS_BJGL", buttons: [] },
  { id: 1000000629, parentId: 0, name: "投标管理(供方)", reskey: "GYS_TBGL", buttons: [] },
];

/** 归一化空 children，避免 Antd Table 在叶子节点显示展开箭头 */
function normalizeTree(nodes: PermissionTreeNode[]): PermissionTreeNode[] {
  return nodes.map((n) => {
    const hasKids = n.children && n.children.length > 0;
    return {
      ...n,
      children: hasKids ? normalizeTree(n.children!) : undefined,
    };
  });
}

function buildMaps(nodes: PermissionTreeNode[]) {
  const nodeMap = new Map<number, PermissionTreeNode>();
  const parentMap = new Map<number, number>();
  const allIds: number[] = [];
  const allBtnIds: number[] = [];

  const walk = (list: PermissionTreeNode[], parentId: number) => {
    list.forEach((n) => {
      nodeMap.set(n.id, n);
      parentMap.set(n.id, parentId);
      allIds.push(n.id);
      n.buttons?.forEach((b) => allBtnIds.push(b.id));
      if (n.children && n.children.length > 0) {
        walk(n.children, n.id);
      }
    });
  };
  walk(nodes, 0);
  return { nodeMap, parentMap, allIds, allBtnIds };
}

function collectDescendantIds(node: PermissionTreeNode): {
  resIds: number[];
  btnIds: number[];
} {
  const resIds: number[] = [node.id];
  const btnIds: number[] = (node.buttons || []).map((b) => b.id);
  node.children?.forEach((child) => {
    const sub = collectDescendantIds(child);
    resIds.push(...sub.resIds);
    btnIds.push(...sub.btnIds);
  });
  return { resIds, btnIds };
}

function collectAncestorIds(
  id: number,
  parentMap: Map<number, number>
): number[] {
  const result: number[] = [];
  let curr = parentMap.get(id);
  while (curr && curr !== 0) {
    result.push(curr);
    curr = parentMap.get(curr);
  }
  return result;
}

function filterTree(
  nodes: PermissionTreeNode[],
  keyword: string
): PermissionTreeNode[] {
  if (!keyword.trim()) return nodes;
  const kw = keyword.trim().toLowerCase();
  const res: PermissionTreeNode[] = [];
  nodes.forEach((n) => {
    const matchedSelf =
      n.name.toLowerCase().includes(kw) ||
      (n.reskey || "").toLowerCase().includes(kw) ||
      (n.buttons || []).some((b) => b.name.toLowerCase().includes(kw));
    const matchedChildren = n.children ? filterTree(n.children, keyword) : [];
    if (matchedSelf || matchedChildren.length > 0) {
      res.push({
        ...n,
        children: matchedChildren.length > 0 ? matchedChildren : n.children,
      });
    }
  });
  return res;
}

/**
 * 完整迁移自老系统 view/system/role/supplier/permissions.ftl + permissions.js：
 * TreeGrid 树形表格（菜单权限 + 叶子节点操作按钮权限 + 父子级联勾选）
 */
export const RolePermissionDrawer: React.FC<PermissionDrawerProps> = ({
  open,
  role,
  menuType = 1,
  onClose,
}) => {
  const screens = useBreakpoint();
  const isMobile = !screens.md;

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [usingMock, setUsingMock] = useState(false);
  const [keyword, setKeyword] = useState("");
  const [treeData, setTreeData] = useState<PermissionTreeNode[]>([]);
  const [expandedKeys, setExpandedKeys] = useState<React.Key[]>([]);
  const [selectedResIds, setSelectedResIds] = useState<number[]>([]);
  const [selectedBtnIds, setSelectedBtnIds] = useState<number[]>([]);

  const { nodeMap, parentMap, allIds, allBtnIds } = useMemo(
    () => buildMaps(treeData),
    [treeData]
  );

  const visibleTree = useMemo(
    () => filterTree(treeData, keyword),
    [treeData, keyword]
  );

  useEffect(() => {
    if (!open || !role) return;
    let cancelled = false;

    const loadData = async () => {
      setLoading(true);
      setKeyword("");
      try {
        const token = localStorage.getItem("srm_token");
        const res = await fetch(
          `/api/roles/${role.id}/permissions?menuType=${menuType}`,
          {
            headers: token ? { Authorization: `Bearer ${token}` } : {},
          }
        );
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = await res.json();
        if (cancelled) return;
        const normalized = normalizeTree(json.tree || []);
        setTreeData(normalized);
        setSelectedResIds(json.selectedResources || []);
        setSelectedBtnIds(json.selectedButtons || []);
        // 默认不展开二级目录，保持顶层收起整洁
        setExpandedKeys([]);
        setUsingMock(false);
      } catch {
        if (cancelled) return;
        const mockTree = normalizeTree(
          menuType === 2 ? MOCK_WECHAT_TREE : MOCK_PC_TREE
        );
        setTreeData(mockTree);
        setExpandedKeys([]);
        setUsingMock(true);

        // 优先回显本地 Mock 持久化记录
        try {
          const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
          const key = `${role.id}_${menuType}`;
          if (saved[key]) {
            setSelectedResIds(saved[key].resources || []);
            setSelectedBtnIds(saved[key].buttons || []);
            return;
          }
        } catch {
          // ignore
        }
        const maps = buildMaps(mockTree);
        if (role.rolekey === "admin") {
          setSelectedResIds(maps.allIds);
          setSelectedBtnIds(maps.allBtnIds);
        } else {
          setSelectedResIds(menuType === 2 ? [] : [1, 3]);
          setSelectedBtnIds(menuType === 2 ? [] : [19, 20]);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadData();
    return () => {
      cancelled = true;
    };
  }, [open, role, menuType]);

  /** 父子级联勾选：勾选父节点全选所有子孙菜单及按钮，取消则全部取消 */
  const handleToggleRow = (record: PermissionTreeNode, checked: boolean) => {
    const { resIds, btnIds } = collectDescendantIds(record);
    if (checked) {
      const ancestors = collectAncestorIds(record.id, parentMap);
      setSelectedResIds((prev) =>
        Array.from(new Set([...prev, ...resIds, ...ancestors]))
      );
      if (menuType === 1 && btnIds.length > 0) {
        setSelectedBtnIds((prev) => Array.from(new Set([...prev, ...btnIds])));
      }
    } else {
      const removeRes = new Set(resIds);
      const removeBtn = new Set(btnIds);
      setSelectedResIds((prev) => prev.filter((id) => !removeRes.has(id)));
      setSelectedBtnIds((prev) => prev.filter((id) => !removeBtn.has(id)));
    }
  };

  /** 复刻老系统 selectButton：勾选按钮时自动选中该行菜单及其父级菜单 */
  const handleToggleButton = (
    record: PermissionTreeNode,
    btnId: number,
    checked: boolean
  ) => {
    if (checked) {
      setSelectedBtnIds((prev) => Array.from(new Set([...prev, btnId])));
      const ancestors = collectAncestorIds(record.id, parentMap);
      setSelectedResIds((prev) =>
        Array.from(new Set([...prev, record.id, ...ancestors]))
      );
    } else {
      setSelectedBtnIds((prev) => prev.filter((id) => id !== btnId));
    }
  };

  const handleSave = async () => {
    if (!role) return;
    if (selectedResIds.length === 0) {
      message.warning("未选择任何数据!");
      return;
    }

    // 组装与老系统 permissions.js 一致的 buttons 结构：[{ id, resourceId }]
    const buttonPayload: Array<{ id: number; resourceId: number }> = [];
    const selectedBtnSet = new Set(selectedBtnIds);
    nodeMap.forEach((node) => {
      node.buttons?.forEach((b) => {
        if (selectedBtnSet.has(b.id)) {
          buttonPayload.push({ id: b.id, resourceId: b.resourceId });
        }
      });
    });

    setSaving(true);
    try {
      if (!usingMock) {
        const token = localStorage.getItem("srm_token");
        const res = await fetch(`/api/roles/${role.id}/permissions`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify({
            menuType,
            resources: selectedResIds,
            buttons: buttonPayload,
          }),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
      } else {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
        saved[`${role.id}_${menuType}`] = {
          resources: selectedResIds,
          buttons: selectedBtnIds,
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
      }
      message.success("保存权限分配成功");
      onClose();
    } catch {
      message.warning("保存失败（如直连测试库，请确认当前账号具备写权限）");
    } finally {
      setSaving(false);
    }
  };

  const selectedResSet = useMemo(
    () => new Set(selectedResIds),
    [selectedResIds]
  );
  const selectedBtnSet = useMemo(
    () => new Set(selectedBtnIds),
    [selectedBtnIds]
  );

  const columns: ColumnsType<PermissionTreeNode> = [
    {
      title: "菜单权限",
      dataIndex: "name",
      width: 260,
      ellipsis: true,
      render: (val, record) => (
        <Space size={6}>
          <Text strong={!record.children ? false : true}>{val}</Text>
          {record.reskey && (
            <Text type="secondary" style={{ fontSize: 12 }}>
              {record.reskey}
            </Text>
          )}
        </Space>
      ),
    },
    {
      title: "授权",
      key: "checked",
      width: 68,
      align: "center",
      render: (_, record) => {
        const { resIds } = collectDescendantIds(record);
        const childResIds = resIds.slice(1);
        const isChecked = selectedResSet.has(record.id);
        const selectedChildCount = childResIds.filter((id) =>
          selectedResSet.has(id)
        ).length;
        const isIndeterminate =
          childResIds.length > 0 &&
          ((selectedChildCount > 0 && selectedChildCount < childResIds.length) ||
            (isChecked && selectedChildCount === 0));
        return (
          <Checkbox
            checked={
              childResIds.length > 0
                ? isChecked && selectedChildCount === childResIds.length
                : isChecked
            }
            indeterminate={isIndeterminate}
            onChange={(e) => handleToggleRow(record, e.target.checked)}
          />
        );
      },
    },
    ...(menuType === 1
      ? [
          {
            title: "操作按钮权限",
            key: "buttons",
            render: (_: unknown, record: PermissionTreeNode) => {
              if (record.children && record.children.length > 0) {
                return <Text type="secondary">-</Text>;
              }
              if (!record.buttons || record.buttons.length === 0) {
                return (
                  <Text type="secondary" style={{ fontSize: 12 }}>
                    无配置按钮
                  </Text>
                );
              }
              return (
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: "6px 14px",
                    whiteSpace: "normal",
                  }}
                >
                  {record.buttons.map((btn) => (
                    <Checkbox
                      key={btn.id}
                      style={{ marginInlineStart: 0 }}
                      checked={selectedBtnSet.has(btn.id)}
                      onChange={(e) =>
                        handleToggleButton(record, btn.id, e.target.checked)
                      }
                    >
                      {btn.name}
                    </Checkbox>
                  ))}
                </div>
              );
            },
          } as ColumnsType<PermissionTreeNode>[number],
        ]
      : []),
  ];

  return (
    <Drawer
      title={
        <Space wrap>
          {menuType === 2 ? (
            <WechatOutlined style={{ color: "#07c160" }} />
          ) : (
            <SafetyCertificateOutlined style={{ color: "#2563eb" }} />
          )}
          <span>{menuType === 2 ? "分配小程序菜单权限" : "分配权限"}</span>
          {role && <Tag color="blue">{role.name}</Tag>}
          <Tag bordered={false} color={usingMock ? "gold" : "green"}>
            {usingMock ? "Mock 演示数据" : "直连 SRM 权限表"}
          </Tag>
        </Space>
      }
      open={open}
      onClose={onClose}
      width={isMobile ? "100%" : menuType === 2 ? 720 : 1180}
      destroyOnClose
      extra={
        <Space>
          <Button onClick={onClose}>关闭</Button>
          <Button type="primary" loading={saving} onClick={handleSave}>
            提交
          </Button>
        </Space>
      }
    >
      <Spin spinning={loading}>
        <Space direction="vertical" size={12} style={{ width: "100%" }}>
          <Space
            wrap
            style={{ width: "100%", justifyContent: "space-between" }}
          >
            <Input
              allowClear
              prefix={<SearchOutlined style={{ color: "#94a3b8" }} />}
              placeholder="搜索菜单名称 / 权限编码 / 按钮名称"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              style={{ width: isMobile ? "100%" : 280 }}
            />
            <Space wrap size={8}>
              <Button size="small" onClick={() => setExpandedKeys(allIds)}>
                全部展开
              </Button>
              <Button size="small" onClick={() => setExpandedKeys([])}>
                全部折叠
              </Button>
              <Button
                size="small"
                onClick={() => {
                  setSelectedResIds(allIds);
                  if (menuType === 1) setSelectedBtnIds(allBtnIds);
                }}
              >
                全选
              </Button>
              <Button
                size="small"
                onClick={() => {
                  setSelectedResIds([]);
                  setSelectedBtnIds([]);
                }}
              >
                清空
              </Button>
              <Text type="secondary" style={{ fontSize: 12 }}>
                已选菜单 {selectedResIds.length} 项
                {menuType === 1 ? ` · 按钮 ${selectedBtnIds.length} 项` : ""}
              </Text>
            </Space>
          </Space>

          <Table<PermissionTreeNode>
            rowKey="id"
            size="small"
            bordered
            pagination={false}
            dataSource={visibleTree}
            columns={columns}
            scroll={{ y: "calc(100vh - 220px)" }}
            expandable={{
              expandedRowKeys: expandedKeys,
              onExpandedRowsChange: (keys) => setExpandedKeys([...keys]),
            }}
          />
        </Space>
      </Spin>
    </Drawer>
  );
};
