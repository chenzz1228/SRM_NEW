import React, { useState } from "react";
import { Alert, Button, Card, Input, Space, Typography } from "antd";
import { LinkOutlined } from "@ant-design/icons";

const { Title, Text } = Typography;

/**
 * 渐进式迁移样板：
 * 在新主壳（Refine + Ant Design 5）中通过 iframe 托管尚未迁移的老 SRM FreeMarker 页面，
 * 通过 Nginx 同域共享登录态，实现“逐个菜单平滑切换”。
 */
export const LegacyBridgePage: React.FC = () => {
  const [url, setUrl] = useState("");
  const [activeUrl, setActiveUrl] = useState("");

  return (
    <Space direction="vertical" size={16} style={{ width: "100%" }}>
      <div>
        <Title level={4} style={{ margin: 0 }}>
          旧 SRM 页面渐进共存演示（iframe 托管）
        </Title>
        <Text type="secondary">
          迁移过渡期内，未改造的老 FTL 页面可直接挂载在此容器中运行，迁完一个菜单切一个路由。
        </Text>
      </div>

      <Alert
        type="info"
        showIcon
        message="使用说明"
        description="正式接入时，由 Nginx 将 /legacy/* 反向代理到老 t-oa-portal，与新系统共享会话或单点登录态。下方可输入任意测试页面 URL 预览嵌入效果。"
      />

      <Card size="small">
        <Space.Compact style={{ width: "100%" }}>
          <Input
            prefix={<LinkOutlined />}
            placeholder="输入老 SRM 页面地址（例如 http://localhost:8888/xxx/index）"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
          />
          <Button type="primary" onClick={() => setActiveUrl(url)}>
            加载预览
          </Button>
        </Space.Compact>
      </Card>

      {activeUrl ? (
        <Card bodyStyle={{ padding: 0, overflow: "hidden" }}>
          <iframe
            src={activeUrl}
            title="Legacy SRM Page"
            style={{ width: "100%", height: "68vh", border: "none" }}
          />
        </Card>
      ) : (
        <Card style={{ textAlign: "center", padding: "48px 16px" }}>
          <Text type="secondary">
            暂无加载中的旧页面。在上方输入老系统页面 URL 即可预览 iframe 嵌套效果。
          </Text>
        </Card>
      )}
    </Space>
  );
};
