import React, { useEffect } from "react";
import { useLogin } from "@refinedev/core";
import {
  Button,
  Card,
  Divider,
  Form,
  Input,
  Space,
  Typography,
  message,
} from "antd";
import {
  LockOutlined,
  SafetyCertificateOutlined,
  UserOutlined,
  WechatOutlined,
} from "@ant-design/icons";

const { Title, Text } = Typography;

export const LoginPage: React.FC = () => {
  const { mutate: login, isLoading } = useLogin();

  // 如果是从企业微信工作台带 ?code=xxx 进入，自动触发免登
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
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 16,
        background:
          "linear-gradient(135deg, #f0f5ff 0%, #e6f4ff 50%, #f5f7fa 100%)",
      }}
    >
      <Card
        style={{
          width: "100%",
          maxWidth: 400,
          borderRadius: 12,
          boxShadow: "0 12px 32px rgba(22, 119, 255, 0.08)",
        }}
      >
        <Space
          direction="vertical"
          size={4}
          style={{ width: "100%", textAlign: "center", marginBottom: 24 }}
        >
          <SafetyCertificateOutlined
            style={{ fontSize: 36, color: "#1677ff" }}
          />
          <Title level={4} style={{ margin: "8px 0 0" }}>
            Haosen SRM Next
          </Title>
          <Text type="secondary" style={{ fontSize: 13 }}>
            Java 21 + Refine + Ant Design 5 原型框架
          </Text>
        </Space>

        <Form
          layout="vertical"
          initialValues={{ username: "admin", password: "123456" }}
          onFinish={onFinish}
          size="large"
        >
          <Form.Item
            name="username"
            rules={[{ required: true, message: "请输入账号" }]}
          >
            <Input prefix={<UserOutlined />} placeholder="账号（默认 admin）" />
          </Form.Item>
          <Form.Item
            name="password"
            rules={[{ required: true, message: "请输入密码" }]}
          >
            <Input.Password
              prefix={<LockOutlined />}
              placeholder="密码（默认 123456）"
            />
          </Form.Item>
          <Form.Item style={{ marginBottom: 12 }}>
            <Button type="primary" htmlType="submit" block loading={isLoading}>
              登录系统
            </Button>
          </Form.Item>
        </Form>

        <Divider plain style={{ margin: "16px 0", fontSize: 12 }}>
          企业微信工作台入口
        </Divider>

        <Button
          block
          size="large"
          icon={<WechatOutlined style={{ color: "#07c160" }} />}
          onClick={handleWecomMockLogin}
          loading={isLoading}
        >
          企业微信 H5 免登演示
        </Button>
      </Card>
    </div>
  );
};
