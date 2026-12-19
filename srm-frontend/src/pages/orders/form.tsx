import React, { useEffect } from "react";
import {
  Button,
  Col,
  DatePicker,
  Drawer,
  Form,
  Grid,
  Input,
  InputNumber,
  Row,
  Select,
  Space,
} from "antd";
import dayjs from "dayjs";
import type { PurchaseOrder } from "../../providers/dataProvider";

const { useBreakpoint } = Grid;

interface OrderFormDrawerProps {
  open: boolean;
  editingRecord: PurchaseOrder | null;
  submitting?: boolean;
  onClose: () => void;
  onSubmit: (values: Partial<PurchaseOrder>) => void;
}

export const OrderFormDrawer: React.FC<OrderFormDrawerProps> = ({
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
          ...editingRecord,
          deliveryDate: editingRecord.deliveryDate
            ? dayjs(editingRecord.deliveryDate)
            : undefined,
        });
      } else {
        form.resetFields();
        form.setFieldsValue({
          currency: "CNY",
          status: "DRAFT",
          purchaseGroup: "原料采购组",
          deliveryDate: dayjs().add(15, "day"),
        });
      }
    }
  }, [open, editingRecord, form]);

  const handleOk = async () => {
    const values = await form.validateFields();
    onSubmit({
      ...values,
      deliveryDate: values.deliveryDate
        ? values.deliveryDate.format("YYYY-MM-DD")
        : undefined,
    });
  };

  return (
    <Drawer
      title={editingRecord ? `编辑采购订单：${editingRecord.orderNo}` : "新建采购订单"}
      open={open}
      onClose={onClose}
      width={isMobile ? "100%" : 540}
      destroyOnClose
      extra={
        <Space>
          <Button onClick={onClose}>取消</Button>
          <Button type="primary" loading={submitting} onClick={handleOk}>
            保存
          </Button>
        </Space>
      }
    >
      <Form form={form} layout="vertical">
        <Row gutter={16}>
          <Col xs={24} sm={12}>
            <Form.Item label="订单编号" name="orderNo">
              <Input placeholder="留空自动生成" disabled={!!editingRecord} />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12}>
            <Form.Item
              label="订单状态"
              name="status"
              rules={[{ required: true, message: "请选择状态" }]}
            >
              <Select
                options={[
                  { label: "草稿", value: "DRAFT" },
                  { label: "审批中", value: "PENDING" },
                  { label: "已审批", value: "APPROVED" },
                  { label: "供应商已确认", value: "CONFIRMED" },
                ]}
              />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12}>
            <Form.Item
              label="供应商编码"
              name="supplierCode"
              rules={[{ required: true, message: "请输入供应商编码" }]}
            >
              <Input placeholder="如 SUP00102" />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12}>
            <Form.Item
              label="采购组"
              name="purchaseGroup"
              rules={[{ required: true, message: "请选择采购组" }]}
            >
              <Select
                options={[
                  { label: "原料采购组", value: "原料采购组" },
                  { label: "设备采购组", value: "设备采购组" },
                  { label: "研发采购组", value: "研发采购组" },
                  { label: "综合采购组", value: "综合采购组" },
                  { label: "外包服务组", value: "外包服务组" },
                ]}
              />
            </Form.Item>
          </Col>
          <Col xs={24}>
            <Form.Item
              label="供应商名称"
              name="supplierName"
              rules={[{ required: true, message: "请输入供应商名称" }]}
            >
              <Input placeholder="请输入供应商全称" />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12}>
            <Form.Item
              label="含税金额（元）"
              name="taxAmount"
              rules={[{ required: true, message: "请输入含税金额" }]}
            >
              <InputNumber
                style={{ width: "100%" }}
                min={0}
                precision={2}
                placeholder="0.00"
              />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12}>
            <Form.Item label="期望交货日期" name="deliveryDate">
              <DatePicker style={{ width: "100%" }} />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12}>
            <Form.Item label="采购员" name="buyer">
              <Input placeholder="采购负责人" />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12}>
            <Form.Item label="币种" name="currency">
              <Select
                options={[
                  { label: "人民币 (CNY)", value: "CNY" },
                  { label: "美元 (USD)", value: "USD" },
                  { label: "欧元 (EUR)", value: "EUR" },
                ]}
              />
            </Form.Item>
          </Col>
          <Col xs={24}>
            <Form.Item label="备注说明" name="remark">
              <Input.TextArea rows={3} placeholder="填写采购用途或交期说明" />
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </Drawer>
  );
};
