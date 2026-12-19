import React, { useEffect } from "react";
import { useLogin } from "@refinedev/core";
import {
  Button,
  Card,
  Col,
  Divider,
  Form,
  Grid,
  Input,
  Row,
  Space,
  Tag,
  Typography,
  message,
} from "antd";
import {
  CheckCircleFilled,
  LockOutlined,
  UserOutlined,
  WechatOutlined,
} from "@ant-design/icons";

const { Title, Text, Paragraph } = Typography;
const { useBreakpoint } = Grid;

export const LoginPage: React.FC = () => {
  const { mutate: login, isLoading } = useLogin();
  const screens = useBreakpoint();
  const isMobile = !screens.lg;

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get("code");
    if (code) {
      login({ wecomCode: code });
    }
  }, [login]);

  const onFinish = (values: { username: string; password: string }) => {
    login(values);
  };

  const handleWecomMockLogin = () => {
    message.info("模拟企业微信 H5 OAuth2 免登...");
    login({ wecomCode: "MOCK_WECOM_H5_CODE" });
  };

  return (
    <Row style={{ minHeight: "100vh", background: "#f8fafc" }}>
      {/* PC 端左侧商业品牌展示区 */}
      {!isMobile && (
        <Col
          lg={13}
          xl={14}
          style={{
            background:
              "radial-gradient(circle at 20% 20%, #1d4ed8 0%, #0f172a 58%, #020617 100%)",
            color: "#ffffff",
            padding: "56px 64px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            position: "relative",
            overflow: "hidden",
          }}
        >
          {/* 顶部品牌标识 */}
          <Space size={12}>
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: 12,
                background: "linear-gradient(135deg, #3b82f6 0%, #06b6d4 100%)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: 800,
                fontSize: 20,
                boxShadow: "0 8px 24px rgba(59, 130, 246, 0.45)",
              }}
            >
              H
            </div>
            <div>
              <div style={{ fontSize: 18, fontWeight: 700 }}>
                Haosen SRM Next
              </div>
              <div style={{ fontSize: 12, color: "rgba(203, 213, 225, 0.78)" }}>
                新一代供应链协同与采购管理平台
              </div>
            </div>
          </Space>

          {/* 中部价值主张 */}
          <div style={{ maxWidth: 520 }}>
            <Tag
              color="blue"
              style={{
                borderRadius: 999,
                padding: "3px 12px",
                marginBottom: 18,
                background: "rgba(59, 130, 246, 0.2)",
                borderColor: "rgba(96, 165, 250, 0.35)",
                color: "#93c5fd",
              }}
            >
              Java 21 · Refine · Ant Design 5
            </Tag>
            <Title
              level={1}
              style={{
                color: "#ffffff",
                margin: "0 0 16px",
                fontSize: 38,
                lineHeight: 1.25,
              }}
            >
              数字化采购协同
              <br />
              连接全链路供应链生态
            </Title>
            <Paragraph
              style={{
                color: "rgba(226, 232, 240, 0.78)",
                fontSize: 15,
                lineHeight: 1.75,
                marginBottom: 32,
              }}
            >
              覆盖供应商全生命周期管理、寻源招投标、采购订单交付及财务对账结算，全面适配
              PC 桌面端与企业微信 H5 移动办公。
            </Paragraph>

            <Space direction="vertical" size={14}>
              {[
                "一套前端代码无缝适配 PC 桌面与企业微信 H5 工作台",
                "独立 BPM 审批流平滑集成，支持老 SRM 页面渐进式迁移",
                "模块化单体 Java 21 后端架构，高并发虚拟线程加持",
              ].map((text) => (
                <Space key={text} size={10}>
                  <CheckCircleFilled style={{ color: "#38bdf8", fontSize: 16 }} />
                  <Text style={{ color: "rgba(241, 245, 249, 0.9)" }}>
                    {text}
                  </Text>
                </Space>
              ))}
            </Space>
          </div>

          {/* 底部版权 */}
          <Text style={{ color: "rgba(148, 163, 184, 0.7)", fontSize: 12 }}>
            © 2026 Haosen Pharmaceutical · Enterprise SRM Platform
          </Text>
        </Col>
      )}

      {/* 右侧登录表单区 */}
      <Col
        xs={24}
        lg={11}
        xl={10}
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: isMobile ? 16 : 48,
        }}
      >
        <Card
          bordered={false}
          style={{
            width: "100%",
            maxWidth: 420,
            borderRadius: 16,
            boxShadow: "0 20px 50px rgba(15, 23, 42, 0.08)",
            padding: isMobile ? 4 : 12,
          }}
        >
          <div style={{ marginBottom: 28 }}>
            {isMobile && (
              <Space style={{ marginBottom: 12 }}>
                <div
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: 10,
                    background:
                      "linear-gradient(135deg, #2563eb 0%, #06b6d4 100%)",
                    color: "#fff",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontWeight: 800,
                  }}
                >
                  H
                </div>
                <Text strong style={{ fontSize: 16 }}>
                  Haosen SRM Next
                </Text>
              </Space>
            )}
            <Title level={3} style={{ margin: "0 0 6px" }}>
              欢迎登录
            </Title>
            <Text type="secondary">请使用您的企业账号或企业微信快捷登录</Text>
          </div>

          <Form
            layout="vertical"
            initialValues={{ username: "admin", password: "123456" }}
            onFinish={onFinish}
            size="large"
          >
            <Form.Item
              label="账号"
              name="username"
              rules={[{ required: true, message: "请输入账号" }]}
            >
              <Input
                prefix={<UserOutlined style={{ color: "#94a3b8" }} />}
                placeholder="默认 admin"
              />
            </Form.Item>
            <Form.Item
              label="密码"
              name="password"
              rules={[{ required: true, message: "请输入密码" }]}
            >
              <Input.Password
                prefix={<LockOutlined style={{ color: "#94a3b8" }} />}
                placeholder="默认 123456"
              />
            </Form.Item>
            <Form.Item style={{ marginTop: 24, marginBottom: 12 }}>
              <Button
                type="primary"
                htmlType="submit"
                block
                loading={isLoading}
                style={{
                  height: 44,
                  fontWeight: 600,
                  background:
                    "linear-gradient(90deg, #2563eb 0%, #3b82f6 100%)",
                  border: "none",
                }}
              >
                登录工作台
              </Button>
            </Form.Item>
          </Form>

          <Divider plain style={{ margin: "20px 0", fontSize: 12 }}>
            企微移动办公快捷入口
          </Divider>

          <Button
            block
            size="large"
            icon={<WechatOutlined style={{ color: "#07c160", fontSize: 18 }} />}
            onClick={handleWecomMockLogin}
            loading={isLoading}
            style={{ height: 44, borderRadius: 10 }}
          >
            企业微信 H5 一键免登
          </Button>
        </Card>
      </Col>
    </Row>
  );
};
