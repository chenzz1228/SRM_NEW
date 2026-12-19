import React from "react";
import { useGetIdentity, useLogout } from "@refinedev/core";
import {
  Avatar,
  Dropdown,
  Grid,
  Layout,
  Space,
  Tag,
  Typography,
  theme,
} from "antd";
import {
  DesktopOutlined,
  LogoutOutlined,
  MobileOutlined,
  UserOutlined,
} from "@ant-design/icons";
import type { UserIdentity } from "../providers/authProvider";

const { Header: AntdHeader } = Layout;
const { Text } = Typography;
const { useBreakpoint } = Grid;

export const AppHeader: React.FC = () => {
  const { token } = theme.useToken();
  const screens = useBreakpoint();
  const isMobile = !screens.md;
  const { data: user } = useGetIdentity<UserIdentity>();
  const { mutate: logout } = useLogout();

  return (
    <AntdHeader
      style={{
        background: token.colorBgElevated,
        padding: isMobile ? "0 12px" : "0 24px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        borderBottom: `1px solid ${token.colorBorderSecondary}`,
        height: 56,
        position: "sticky",
        top: 0,
        zIndex: 10,
      }}
    >
      <Space size={8}>
        <Tag
          color={isMobile ? "green" : "blue"}
          icon={isMobile ? <MobileOutlined /> : <DesktopOutlined />}
        >
          {isMobile ? "企微 H5 视图" : "PC 桌面视图"}
        </Tag>
        {!isMobile && (
          <Text type="secondary" style={{ fontSize: 12 }}>
            按 F12 切换手机模式可实时预览企微 H5 自适应卡片
          </Text>
        )}
      </Space>

      <Dropdown
        menu={{
          items: [
            {
              key: "dept",
              label: `部门：${user?.department ?? "供应链管理部"}`,
              disabled: true,
            },
            { type: "divider" },
            {
              key: "logout",
              icon: <LogoutOutlined />,
              label: "退出登录",
              danger: true,
              onClick: () => logout(),
            },
          ],
        }}
      >
        <Space style={{ cursor: "pointer" }}>
          <Avatar
            size="small"
            icon={<UserOutlined />}
            style={{ backgroundColor: token.colorPrimary }}
          />
          {!isMobile && <Text strong>{user?.name ?? "采购管理员"}</Text>}
        </Space>
      </Dropdown>
    </AntdHeader>
  );
};
