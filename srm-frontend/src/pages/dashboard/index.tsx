import React from "react";
import { useGo } from "@refinedev/core";
import {
  Button,
  Card,
  Col,
  List,
  Row,
  Space,
  Statistic,
  Tag,
  Typography,
} from "antd";
import {
  CheckCircleOutlined,
  ClockCircleOutlined,
  FileTextOutlined,
  RightOutlined,
  ShopOutlined,
} from "@ant-design/icons";

const { Title, Text } = Typography;

const todoList = [
  {
    id: "BPM-202612-001",
    title: "设备采购订单 PO2026120002 待审批",
    dept: "设备采购组 · ¥456,000.00",
    tag: "待审批",
    color: "orange",
  },
  {
    id: "BPM-202612-002",
    title: "委托检测服务单 PO2026120005 待确认",
    dept: "外包服务组 · ¥320,000.00",
    tag: "待审批",
    color: "orange",
  },
  {
    id: "SUP-202612-008",
    title: "新供应商准入资料复核（演示待办）",
    dept: "供应商管理部",
    tag: "加急",
    color: "red",
  },
];

export const DashboardPage: React.FC = () => {
  const go = useGo();

  return (
    <Space direction="vertical" size={16} style={{ width: "100%" }}>
      <div>
        <Title level={4} style={{ margin: 0 }}>
          SRM 协同工作台
        </Title>
        <Text type="secondary">
          前后端分离原型框架（支持 PC 浏览器与企业微信 H5 手机网页版自适应）
        </Text>
      </div>

      <Row gutter={[16, 16]}>
        <Col xs={12} sm={12} md={6}>
          <Card hoverable onClick={() => go({ to: "/orders" })}>
            <Statistic
              title="本月采购订单"
              value={128}
              prefix={<FileTextOutlined style={{ color: "#1677ff" }} />}
            />
          </Card>
        </Col>
        <Col xs={12} sm={12} md={6}>
          <Card>
            <Statistic
              title="待审批单据"
              value={14}
              valueStyle={{ color: "#fa8c16" }}
              prefix={<ClockCircleOutlined />}
            />
          </Card>
        </Col>
        <Col xs={12} sm={12} md={6}>
          <Card>
            <Statistic
              title="合格供应商"
              value={842}
              valueStyle={{ color: "#52c41a" }}
              prefix={<ShopOutlined />}
            />
          </Card>
        </Col>
        <Col xs={12} sm={12} md={6}>
          <Card>
            <Statistic
              title="按时交付率"
              value={96.4}
              suffix="%"
              prefix={<CheckCircleOutlined style={{ color: "#13c2c2" }} />}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={14}>
          <Card
            title="我的审批待办（企微 H5 高频场景）"
            extra={
              <Button
                type="link"
                size="small"
                onClick={() => go({ to: "/orders" })}
              >
                进入订单管理 <RightOutlined />
              </Button>
            }
          >
            <List
              dataSource={todoList}
              renderItem={(item) => (
                <List.Item
                  actions={[
                    <Button
                      key="go"
                      type="link"
                      size="small"
                      onClick={() => go({ to: "/orders" })}
                    >
                      处理
                    </Button>,
                  ]}
                >
                  <List.Item.Meta
                    title={
                      <Space wrap size={6}>
                        <span>{item.title}</span>
                        <Tag color={item.color}>{item.tag}</Tag>
                      </Space>
                    }
                    description={item.dept}
                  />
                </List.Item>
              )}
            />
          </Card>
        </Col>

        <Col xs={24} lg={10}>
          <Card title="原型架构特性说明">
            <Space direction="vertical" size={10} style={{ width: "100%" }}>
              <div>
                <Tag color="blue">后端</Tag> Java 21 + Spring Boot 3.4 + 虚拟线程 + OpenAPI 3
              </div>
              <div>
                <Tag color="geekblue">前端</Tag> Refine 4 + React 18 + TypeScript + Ant Design 5
              </div>
              <div>
                <Tag color="green">企微 H5</Tag> 响应式主壳 + 窄屏自动表格转卡片 + 全屏抽屉表单
              </div>
              <div>
                <Tag color="purple">渐进迁移</Tag> 左侧「旧系统共存演示」支持 iframe 托管未迁移页面
              </div>
            </Space>
          </Card>
        </Col>
      </Row>
    </Space>
  );
};
