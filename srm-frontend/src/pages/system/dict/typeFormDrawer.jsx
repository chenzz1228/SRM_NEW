import React, { useEffect } from "react";
import { Button, Drawer, Form, Grid, Input, Space } from "antd";

export const TypeFormDrawer = ({ open, record, loading, onClose, onSubmit }) => {
  const [form] = Form.useForm();
  const screens = Grid.useBreakpoint();

  useEffect(() => {
    if (!open) return;
    form.setFieldsValue({
      dictTypeName: record?.dictTypeName || "",
      dictTypeValue: record?.dictTypeValue || "",
      remark: record?.remark || "",
    });
  }, [form, open, record]);

  return (
    <Drawer
      title={record ? "编辑字典类型" : "新增字典类型"}
      open={open}
      onClose={onClose}
      width={screens.md ? 480 : "100%"}
      destroyOnClose
      extra={
        <Space>
          <Button onClick={onClose}>取消</Button>
          <Button type="primary" loading={loading} onClick={() => form.submit()}>
            保存
          </Button>
        </Space>
      }
    >
      <Form form={form} layout="vertical" onFinish={onSubmit}>
        <Form.Item
          name="dictTypeName"
          label="字典类型名"
          rules={[{ required: true, message: "请输入字典类型名" }]}
        >
          <Input placeholder="例如：供应商类别" maxLength={100} />
        </Form.Item>
        <Form.Item
          name="dictTypeValue"
          label="字典类型值"
          rules={[{ required: true, message: "请输入字典类型值" }]}
        >
          <Input placeholder="例如：supplier_genre" maxLength={100} />
        </Form.Item>
        <Form.Item name="remark" label="备注">
          <Input.TextArea rows={4} placeholder="请输入备注" maxLength={500} />
        </Form.Item>
      </Form>
    </Drawer>
  );
};
