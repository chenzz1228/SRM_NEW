import React, { useEffect, useMemo } from "react";
import { Button, Drawer, Form, Grid, Input, InputNumber, Select, Space, TreeSelect } from "antd";

const CITY_OPTIONS = [
  ["A", "集团"], ["B", "总部"], ["C", "公司"], ["D", "区域"],
  ["E", "大区"], ["F", "工厂"], ["G", "工厂部门"], ["H", "其他"],
];
const LEVEL_OPTIONS = [[1, "I"], [2, "II"], [3, "III"], [4, "IV"]];

function buildTreeOptions(nodes, disabledIds = new Set()) {
  return nodes.map((node) => ({
    title: `${node.orgName}（${node.orgCode}）`,
    value: node.orgId,
    key: node.orgId,
    disabled: disabledIds.has(node.orgId),
    children: node.children?.length ? buildTreeOptions(node.children, disabledIds) : undefined,
  }));
}

function collectDescendantIds(node, result = new Set()) {
  if (!node) return result;
  result.add(node.orgId);
  (node.children || []).forEach((child) => collectDescendantIds(child, result));
  return result;
}

export const OrgFormDrawer = ({ open, record, parentId, treeData, loading, onClose, onSubmit }) => {
  const [form] = Form.useForm();
  const screens = Grid.useBreakpoint();

  // 仅在抽屉打开时才构建 3500+ 节点的 TreeSelect 选项，避免主表操作时反复全量递归
  const parentOptions = useMemo(() => {
    if (!open) return [];
    const disabledIds = collectDescendantIds(record);
    return buildTreeOptions(treeData, disabledIds);
  }, [open, record, treeData]);

  useEffect(() => {
    if (!open) return;
    form.setFieldsValue({
      orgCode: record?.orgCode || "",
      orgName: record?.orgName || "",
      shortName: record?.shortName || "",
      orgParentId: record?.orgParentId || parentId || undefined,
      orgLevel: record?.orgLevel || undefined,
      orgCity: record?.orgCity || undefined,
      leaderPerson: record?.leaderPerson || undefined,
      costCenter: record?.costCenter || "",
      state: record?.state || "1",
      remark: record?.remark || "",
    });
  }, [form, open, parentId, record]);

  return (
    <Drawer
      title={record ? "修改组织机构" : parentId ? "新增下级组织" : "新增组织机构"}
      open={open}
      onClose={onClose}
      width={screens.md ? 520 : "100%"}
      destroyOnClose
      styles={{ body: { overflowX: "hidden" } }}
      extra={<Space><Button onClick={onClose}>取消</Button><Button type="primary" loading={loading} onClick={() => form.submit()}>保存</Button></Space>}
    >
      <Form form={form} layout="vertical" onFinish={onSubmit}>
        <Form.Item name="orgCode" label="组织编码" rules={[{ required: true, message: "请输入组织编码" }]}>
          <Input placeholder="请输入组织编码" maxLength={100} />
        </Form.Item>
        <Form.Item name="orgName" label="组织名称" rules={[{ required: true, message: "请输入组织名称" }]}>
          <Input placeholder="请输入组织名称" maxLength={200} />
        </Form.Item>
        <Form.Item name="shortName" label="组织简称"><Input placeholder="请输入组织简称" maxLength={100} /></Form.Item>
        <Form.Item name="orgParentId" label="上级组织">
          <TreeSelect
            allowClear
            showSearch
            treeNodeFilterProp="title"
            virtual
            treeData={parentOptions}
            placeholder="请选择或输入名称/编码搜索上级组织"
            style={{ width: "100%" }}
          />
        </Form.Item>
        <Space wrap style={{ width: "100%" }}>
          <Form.Item name="orgLevel" label="组织等级" style={{ minWidth: 180 }}>
            <Select allowClear options={LEVEL_OPTIONS.map(([value, label]) => ({ value, label }))} placeholder="请选择等级" />
          </Form.Item>
          <Form.Item name="orgCity" label="组织性质" style={{ minWidth: 180 }}>
            <Select allowClear options={CITY_OPTIONS.map(([value, label]) => ({ value, label: `${label}（${value}）` }))} placeholder="请选择性质" />
          </Form.Item>
        </Space>
        <Form.Item name="leaderPerson" label="主要负责人 ID"><InputNumber min={1} style={{ width: "100%" }} placeholder="请输入负责人 ID" /></Form.Item>
        <Form.Item name="costCenter" label="成本中心"><Input placeholder="请输入成本中心" maxLength={100} /></Form.Item>
        <Form.Item name="state" label="状态"><Select options={[{ value: "1", label: "有效" }, { value: "0", label: "无效" }]} /></Form.Item>
        <Form.Item name="remark" label="备注"><Input.TextArea rows={4} placeholder="请输入备注" maxLength={500} /></Form.Item>
      </Form>
    </Drawer>
  );
};
