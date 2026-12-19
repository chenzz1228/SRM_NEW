import React, { useEffect } from "react";
import {
  Button,
  Drawer,
  Form,
  Grid,
  Input,
  Space,
} from "antd";
import type { RoleRecord } from "../../../providers/dataProvider";

const { useBreakpoint } = Grid;

interface RoleFormDrawerProps {
  open: boolean;
  editingRecord: RoleRecord | null;
  submitting?: boolean;
  onClose: () => void;
  onSubmit: (values: Partial<RoleRecord>) => void;
}

/**
 * 迁移自老系统 view/system/role/add.ftl 与 edit.ftl：
 * - 新增：角色名称、角色编码、角色描述、备注
 * - 编辑：角色名称与角色编码锁定只读，可修改角色描述与备注
 */
export const RoleFormDrawer: React.FC<RoleFormDrawerProps> = ({
  open,
  editingRecord,
  submitting,
  onClose,
  onSubmit,
}) => {
  const [form] = Form.useForm();
  const screens = useBreakpoint();
  const isMobile = !screens.md;

  useEffect(() => {
    if (open) {
      if (editingRecord) {
        form.setFieldsValue({
          name: editingRecord.name,
          rolekey: editingRecord.rolekey,
          description: editingRecord.description,
          remark: editingRecord.remark,
        });
      } else {
        form.resetFields();
      }
    }
  }, [open, editingRecord, form]);

  const handleOk = async () => {
    const values = await form.validateFields();
    onSubmit({
      name: values.name,
      rolekey: values.rolekey,
      description: values.description,
      remark: values.remark,
    });
  };

  return (
    <Drawer
      title={editingRecord ? `编辑角色：${editingRecord.name}` : "新增角色"}
      open={open}
      onClose={onClose}
      width={isMobile ? "100%" : 460}
      destroyOnClose
      extra={
        <Space>
          <Button onClick={onClose}>关闭</Button>
          <Button type="primary" loading={submitting} onClick={handleOk}>
            提交
          </Button>
        </Space>
      }
    >
      <Form form={form} layout="vertical">
        <Form.Item
          label="角色名"
          name="name"
          rules={[{ required: true, message: "请输入角色名" }]}
        >
          <Input
            placeholder="请输入角色名"
            disabled={!!editingRecord}
          />
        </Form.Item>

        <Form.Item
          label="角色编码"
          name="rolekey"
          rules={[{ required: true, message: "请输入角色编码" }]}
        >
          <Input
            placeholder="请输入角色编码"
            disabled={!!editingRecord}
          />
        </Form.Item>

        <Form.Item label="角色描述" name="description">
          <Input placeholder="请输入角色描述" />
        </Form.Item>

        <Form.Item label="备注" name="remark">
          <Input.TextArea rows={3} placeholder="请输入备注（可选）" />
        </Form.Item>
      </Form>
    </Drawer>
  );
};
