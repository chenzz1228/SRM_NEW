import React, { useEffect, useState } from "react";
import {
  Button,
  Drawer,
  Form,
  Grid,
  Select,
  Space,
  Spin,
  Tag,
  message,
} from "antd";
import { ShopOutlined } from "@ant-design/icons";
import type { RoleRecord } from "../../../providers/dataProvider";
import { useDicts } from "../../../hooks/useDicts";

const { useBreakpoint } = Grid;

const SUPPLIER_PERM_DICT_TYPES = [
  "supplier_genre",
  "gmp_dept",
  "fgmp_dept",
  "marketing",
];

function splitValues(raw?: string): string[] {
  if (!raw) return [];
  return raw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

interface SupplierPermDrawerProps {
  open: boolean;
  role: RoleRecord | null;
  onClose: () => void;
  onSaved: (updated: {
    supplierGenre: string;
    orgCodeGmp: string;
    orgCode: string;
    marketing: string;
  }) => void;
}

/**
 * 完整迁移自老系统「修改查看供应商权限」弹窗 (#editRole)：
 * 字典选项统一通过全局字典仓库 useDicts 懒加载并缓存，二次打开零后端请求。
 */
export const SupplierPermDrawer: React.FC<SupplierPermDrawerProps> = ({
  open,
  role,
  onClose,
  onSaved,
}) => {
  const [form] = Form.useForm();
  const screens = useBreakpoint();
  const isMobile = !screens.md;
  const [saving, setSaving] = useState(false);

  const { dicts, loading, isMock } = useDicts(SUPPLIER_PERM_DICT_TYPES);

  useEffect(() => {
    if (open && role) {
      form.setFieldsValue({
        supplierGenre: splitValues(role.supplierGenre),
        orgCodeGmp: splitValues(role.orgCodeGmp),
        orgCode: splitValues(role.orgCode),
        marketing: splitValues(role.marketing),
      });
    }
  }, [open, role, form]);

  const handleSave = async () => {
    if (!role) return;
    const values = await form.validateFields();
    const payload = {
      supplierGenre: (values.supplierGenre || []).join(","),
      orgCodeGmp: (values.orgCodeGmp || []).join(","),
      orgCode: (values.orgCode || []).join(","),
      marketing: (values.marketing || []).join(","),
    };

    setSaving(true);
    try {
      if (!isMock) {
        const token = localStorage.getItem("srm_token");
        const res = await fetch(`/api/roles/${role.id}/supplier-perm`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
      }
      message.success("修改成功");
      onSaved(payload);
    } catch {
      message.warning("保存失败（如直连测试库，请确认当前账号具备写权限）");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Drawer
      title={
        <Space wrap>
          <ShopOutlined style={{ color: "#2563eb" }} />
          <span>修改查看供应商权限</span>
          {role && <Tag color="blue">{role.name}</Tag>}
          <Tag bordered={false} color={isMock ? "gold" : "green"}>
            {isMock ? "兜底字典仓库" : "全局字典仓库缓存"}
          </Tag>
        </Space>
      }
      open={open}
      onClose={onClose}
      width={isMobile ? "100%" : 540}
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
        <Form form={form} layout="vertical">
          <Form.Item label="供应商类别" name="supplierGenre">
            <Select
              mode="multiple"
              allowClear
              placeholder="-- 请选择 --"
              options={dicts.supplier_genre}
            />
          </Form.Item>

          <Form.Item label="GMP部门" name="orgCodeGmp">
            <Select
              mode="multiple"
              allowClear
              placeholder="-- 请选择 --"
              options={dicts.gmp_dept}
            />
          </Form.Item>

          <Form.Item label="非GMP部门" name="orgCode">
            <Select
              mode="multiple"
              allowClear
              placeholder="-- 请选择 --"
              options={dicts.fgmp_dept}
            />
          </Form.Item>

          <Form.Item label="营销中心" name="marketing">
            <Select
              mode="multiple"
              allowClear
              placeholder="-- 请选择 --"
              options={dicts.marketing}
            />
          </Form.Item>
        </Form>
      </Spin>
    </Drawer>
  );
};
