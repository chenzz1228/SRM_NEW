import React, { useState } from "react";
import { useGetIdentity, useGo } from "@refinedev/core";
import {
  Button,
  Card,
  Col,
  List,
  Progress,
  Row,
  Segmented,
  Space,
  Tag,
  Typography,
  theme,
} from "antd";
import {
  ArrowUpOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  FileTextOutlined,
  PlusOutlined,
  RightOutlined,
  SafetyCertificateOutlined,
  ShopOutlined,
  ThunderboltOutlined,
} from "@ant-design/icons";
import type { UserIdentity } from "../../providers/authProvider";

const { Title, Text } = Typography;

const TODO_ITEMS = [
  {
    id: "BPM-202612-001",
    title: "设备采购订单 PO2026120002 待审批",
    dept: "设备采购组 · 上海迈瑞精密仪器",
    amount: "¥456,000.00",
    tag: "待审批",
    type: "pending",
    color: "orange",
  },
  {
    id: "BPM-202612-002",
    title: "委托检测服务单 PO2026120005 待确认",
    dept: "外包服务组 · 无锡药明康德",
    amount: "¥320,000.00",
    tag: "待审批",
    type: "pending",
    color: "orange",
  },
  {
    id: "SUP-202612-008",
    title: "新供应商准入资质复核（生产原辅料类）",
    dept: "供应商管理部 · 华东大区",
    amount: "加急处理",
    tag: "加急",
    type: "urgent",
    color: "red",
  },
  {
    id: "FIN-202612-019",
    title: "12月包材对账结算单金额复核",
    dept: "财务结算组 · 江苏恒瑞医药包装",
    amount: "¥128,500.00",
    tag: "待确认",
    type: "pending",
    color: "blue",
  },
];

export const DashboardPage: React.FC = () => {
  const go = useGo();
  const { token } = theme.useToken();
  const { data: user } = useGetIdentity<UserIdentity>();
  const [todoTab, setTodoTab] = useState<string>("all");

  const filteredTodos =
    todoTab === "all"
      ? TODO_ITEMS
      : TODO_ITEMS.filter((t) => t.type === todoTab);

  const kpiCards = [
    {
      title: "本月采购订单",
      value: "128",
      unit: "单",
      trend: "+14.2%",
      sub: "本月含税总额 ¥1,057.1 万",
      icon: <FileTextOutlined />,
      iconBg: "rgba(37, 99, 235, 0.12)",
      iconColor: "#2563eb",
      onClick: () => go({ to: "/orders" }),
    },
    {
      title: "待审批流程",
      value: "14",
      unit: "项",
      trend: "3 项加急",
      sub: "已对接独立 BPM 引擎",
      icon: <ClockCircleOutlined />,
      iconBg: "rgba(245, 158, 11, 0.14)",
      iconColor: "#d97706",
    },
    {
      title: "合格供应商",
      value: "842",
      unit: "家",
      trend: "+6 本月新增",
      sub: "活跃合作率 91.8%",
      icon: <ShopOutlined />,
      iconBg: "rgba(16, 185, 129, 0.14)",
      iconColor: "#059669",
    },
    {
      title: "按时交付率",
      value: "96.4",
      unit: "%",
      trend: "+1.8%",
      sub: "较上月提升明显",
      icon: <CheckCircleOutlined />,
      iconBg: "rgba(6, 182, 212, 0.14)",
      iconColor: "#0891b2",
    },
  ];

  return (
    <Space direction="vertical" size={18} style={{ width: "100%" }}>
      {/* 顶部商业欢迎横幅 */}
      <div
        style={{
          borderRadius: 16,
          padding: "24px 28px",
          background:
            "linear-gradient(120deg, #0f172a 0%, #1e3a8a 58%, #2563eb 100%)",
          color: "#ffffff",
          boxShadow: "0 12px 32px rgba(30, 58, 138, 0.22)",
        }}
      >
        <Row justify="space-between" align="middle" gutter={[16, 16]}>
          <Col xs={24} md={16}>
            <Space size={8} style={{ marginBottom: 8 }}>
              <Tag
                bordered={false}
                style={{
                  background: "rgba(255, 255, 255, 0.16)",
                  color: "#e0f2fe",
                  borderRadius: 999,
                }}
              >
                <ThunderboltOutlined /> {user?.department ?? "供应链管理部"}
              </Tag>
            </Space>
            <Title
              level={3}
              style={{ color: "#ffffff", margin: "0 0 6px", fontWeight: 700 }}
            >
              欢迎回来，{user?.name ?? "采购管理员"}
            </Title>
            <Text style={{ color: "rgba(226, 232, 240, 0.85)", fontSize: 14 }}>
              今日有 <strong style={{ color: "#fde047" }}>14</strong>{" "}
              项待审批流程需要处理，系统运行状态正常，已同步适配 PC 与企业微信 H5。
            </Text>
          </Col>
          <Col xs={24} md={8} style={{ textAlign: "right" }}>
            <Space wrap>
              <Button
                type="primary"
                size="large"
                icon={<PlusOutlined />}
                onClick={() => go({ to: "/orders" })}
                style={{
                  background: "#ffffff",
                  color: "#1d4ed8",
                  fontWeight: 600,
                  border: "none",
                }}
              >
                新建采购订单
              </Button>
              <Button
                size="large"
                ghost
                onClick={() => go({ to: "/system/2" })}
                style={{ borderColor: "rgba(255,255,255,0.4)", color: "#fff" }}
              >
                系统管理
              </Button>
            </Space>
          </Col>
        </Row>
      </div>

      {/* 四大商业 KPI 指标卡 */}
      <Row gutter={[16, 16]}>
        {kpiCards.map((item) => (
          <Col xs={12} sm={12} lg={6} key={item.title}>
            <Card
              bordered={false}
              className="srm-kpi-card"
              onClick={item.onClick}
              style={{
                cursor: item.onClick ? "pointer" : "default",
                boxShadow: "0 2px 10px rgba(15, 23, 42, 0.04)",
              }}
            >
              <Row justify="space-between" align="top">
                <Col>
                  <Text type="secondary" style={{ fontSize: 13 }}>
                    {item.title}
                  </Text>
                  <div
                    style={{
                      marginTop: 8,
                      display: "flex",
                      alignItems: "baseline",
                      gap: 4,
                    }}
                  >
                    <span
                      style={{
                        fontSize: 28,
                        fontWeight: 700,
                        lineHeight: 1.1,
                        color: token.colorTextHeading,
                      }}
                    >
                      {item.value}
                    </span>
                    <Text type="secondary" style={{ fontSize: 13 }}>
                      {item.unit}
                    </Text>
                  </div>
                </Col>
                <Col>
                  <div
                    style={{
                      width: 42,
                      height: 42,
                      borderRadius: 12,
                      background: item.iconBg,
                      color: item.iconColor,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 20,
                    }}
                  >
                    {item.icon}
                  </div>
                </Col>
              </Row>
              <div
                style={{
                  marginTop: 14,
                  paddingTop: 10,
                  borderTop: `1px solid ${token.colorBorderSecondary}`,
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  fontSize: 12,
                  flexWrap: "wrap",
                  gap: 4,
                }}
              >
                <Text type="secondary">{item.sub}</Text>
                <Text style={{ color: "#10b981", fontWeight: 600 }}>
                  <ArrowUpOutlined /> {item.trend}
                </Text>
              </div>
            </Card>
          </Col>
        ))}
      </Row>

      {/* 下半区：待办审批中心 + 采购执行可视化 */}
      <Row gutter={[16, 16]}>
        <Col xs={24} lg={15}>
          <Card
            bordered={false}
            style={{
              borderRadius: 12,
              boxShadow: "0 2px 10px rgba(15, 23, 42, 0.04)",
            }}
            title={
              <Space>
                <SafetyCertificateOutlined style={{ color: "#2563eb" }} />
                <span>我的审批待办</span>
              </Space>
            }
            extra={
              <Space size={8} wrap>
                <Segmented
                  size="small"
                  value={todoTab}
                  onChange={(v) => setTodoTab(String(v))}
                  options={[
                    { label: "全部", value: "all" },
                    { label: "待审批", value: "pending" },
                    { label: "加急", value: "urgent" },
                  ]}
                />
                <Button
                  type="link"
                  size="small"
                  onClick={() => go({ to: "/orders" })}
                >
                  全部订单 <RightOutlined />
                </Button>
              </Space>
            }
          >
            <List
              dataSource={filteredTodos}
              renderItem={(item) => (
                <List.Item
                  actions={[
                    <Text
                      key="amt"
                      strong
                      style={{
                        color: item.color === "red" ? "#ef4444" : "#2563eb",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {item.amount}
                    </Text>,
                    <Button
                      key="go"
                      type="primary"
                      ghost
                      size="small"
                      onClick={() => go({ to: "/orders" })}
                    >
                      办理
                    </Button>,
                  ]}
                >
                  <List.Item.Meta
                    title={
                      <Space wrap size={6}>
                        <Text strong>{item.title}</Text>
                        <Tag bordered={false} color={item.color}>
                          {item.tag}
                        </Tag>
                      </Space>
                    }
                    description={item.dept}
                  />
                </List.Item>
              )}
            />
          </Card>
        </Col>

        <Col xs={24} lg={9}>
          <Card
            bordered={false}
            title="本月采购执行与系统健康度"
            style={{
              borderRadius: 12,
              boxShadow: "0 2px 10px rgba(15, 23, 42, 0.04)",
              height: "100%",
            }}
          >
            <Space direction="vertical" size={18} style={{ width: "100%" }}>
              <div>
                <Row justify="space-between" style={{ marginBottom: 4 }}>
                  <Text>原料与包材采购计划完成率</Text>
                  <Text strong>86%</Text>
                </Row>
                <Progress
                  percent={86}
                  showInfo={false}
                  strokeColor={{ from: "#2563eb", to: "#38bdf8" }}
                />
              </div>

              <div>
                <Row justify="space-between" style={{ marginBottom: 4 }}>
                  <Text>供应商订单 24h 确认率</Text>
                  <Text strong>94%</Text>
                </Row>
                <Progress
                  percent={94}
                  showInfo={false}
                  strokeColor={{ from: "#059669", to: "#34d399" }}
                />
              </div>

              <div>
                <Row justify="space-between" style={{ marginBottom: 4 }}>
                  <Text>对账单与影像发票自动流转率</Text>
                  <Text strong>79%</Text>
                </Row>
                <Progress
                  percent={79}
                  showInfo={false}
                  strokeColor={{ from: "#7c3aed", to: "#a78bfa" }}
                />
              </div>

              <div
                style={{
                  marginTop: 6,
                  padding: 14,
                  borderRadius: 10,
                  background: token.colorFillAlter,
                }}
              >
                <Text strong style={{ display: "block", marginBottom: 6 }}>
                  快捷入口
                </Text>
                <Space wrap size={8}>
                  <Button size="small" onClick={() => go({ to: "/orders" })}>
                    采购订单
                  </Button>
                  <Button size="small" onClick={() => go({ to: "/system/2" })}>
                    用户管理
                  </Button>
                  <Button size="small" onClick={() => go({ to: "/system/154" })}>
                    登录日志
                  </Button>
                  <Button size="small" onClick={() => go({ to: "/legacy" })}>
                    旧系统共存
                  </Button>
                </Space>
              </div>
            </Space>
          </Card>
        </Col>
      </Row>
    </Space>
  );
};
