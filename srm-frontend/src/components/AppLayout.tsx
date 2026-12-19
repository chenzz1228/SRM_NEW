import React, { useMemo, useState } from "react";
import { useGetIdentity, useLogout } from "@refinedev/core";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Avatar,
  Badge,
  Button,
  Drawer,
  Dropdown,
  Grid,
  Input,
  Layout,
  Menu,
  Popover,
  Space,
  Tag,
  Tooltip,
  Typography,
  List,
  message,
  theme,
} from "antd";
import type { MenuProps } from "antd";
import {
  AppstoreOutlined,
  BellOutlined,
  DashboardOutlined,
  DesktopOutlined,
  FileSearchOutlined,
  FileTextOutlined,
  LogoutOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  MobileOutlined,
  MoonOutlined,
  SearchOutlined,
  SettingOutlined,
  SunOutlined,
  SyncOutlined,
  TeamOutlined,
  UserOutlined,
} from "@ant-design/icons";
import type { UserIdentity } from "../providers/authProvider";
import { SYSTEM_MENU_TREE, type StaticMenuItem } from "../config/systemMenus";
import { dictStore } from "../stores/dictStore";

const { Sider, Header, Content } = Layout;
const { Text } = Typography;
const { useBreakpoint } = Grid;

interface AppLayoutProps {
  darkMode: boolean;
  onToggleDarkMode: () => void;
  children: React.ReactNode;
}

const NOTIFICATIONS = [
  {
    title: "采购订单 PO2026120002 待您审批",
    time: "5 分钟前",
    type: "审批",
  },
  {
    title: "供应商「上海迈瑞精密仪器」提交了资质更新",
    time: "32 分钟前",
    type: "通知",
  },
  {
    title: "SAP 接口定时同步任务执行完成",
    time: "今天 08:00",
    type: "系统",
  },
];

function buildAntdMenuItems(node: StaticMenuItem): NonNullable<MenuProps["items"]>[number] {
  const iconMap: Record<string, React.ReactNode> = {
    "1": <SettingOutlined />,
    "2": <UserOutlined />,
    "3": <TeamOutlined />,
    "151": <FileSearchOutlined />,
  };

  if (node.children && node.children.length > 0) {
    return {
      key: `dir_${node.id}`,
      icon: iconMap[node.id],
      label: node.name,
      children: node.children.map(buildAntdMenuItems),
    };
  }

  return {
    key: `/system/${node.id}`,
    icon: iconMap[node.id],
    label: node.name,
  };
}

export const AppLayout: React.FC<AppLayoutProps> = ({
  darkMode,
  onToggleDarkMode,
  children,
}) => {
  const { token } = theme.useToken();
  const screens = useBreakpoint();
  const isMobile = !screens.md;
  const location = useLocation();
  const navigate = useNavigate();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [openKeys, setOpenKeys] = useState<string[]>(["dir_1", "dir_151"]);

  const { data: user } = useGetIdentity<UserIdentity>();
  const { mutate: logout } = useLogout();

  const menuItems: MenuProps["items"] = useMemo(
    () => [
      {
        key: "/",
        icon: <DashboardOutlined />,
        label: "协同工作台",
      },
      {
        key: "/orders",
        icon: <FileTextOutlined />,
        label: "采购订单 (Demo)",
      },
      {
        key: "/legacy",
        icon: <AppstoreOutlined />,
        label: "旧系统共存演示",
      },
      buildAntdMenuItems(SYSTEM_MENU_TREE),
    ],
    []
  );

  const selectedKey = location.pathname === "/" ? "/" : location.pathname;

  const handleMenuClick: MenuProps["onClick"] = ({ key }) => {
    if (key.startsWith("/")) {
      navigate(key);
      if (isMobile) {
        setMobileDrawerOpen(false);
      }
    }
  };

  const renderBrand = (isCollapsed: boolean) => (
    <div
      onClick={() => navigate("/")}
      style={{
        height: 60,
        display: "flex",
        alignItems: "center",
        justifyContent: isCollapsed ? "center" : "flex-start",
        padding: isCollapsed ? "0 8px" : "0 18px",
        gap: 10,
        cursor: "pointer",
        borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
      }}
    >
      <div
        style={{
          width: 32,
          height: 32,
          borderRadius: 9,
          background: "linear-gradient(135deg, #3b82f6 0%, #06b6d4 100%)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "#fff",
          fontWeight: 800,
          fontSize: 15,
          flexShrink: 0,
          boxShadow: "0 4px 12px rgba(59, 130, 246, 0.4)",
        }}
      >
        H
      </div>
      {!isCollapsed && (
        <div style={{ lineHeight: 1.2, overflow: "hidden" }}>
          <div
            style={{
              color: "#ffffff",
              fontWeight: 700,
              fontSize: 15,
              letterSpacing: 0.3,
              whiteSpace: "nowrap",
            }}
          >
            Haosen SRM
          </div>
          <div
            style={{
              color: "rgba(148, 163, 184, 0.85)",
              fontSize: 11,
              whiteSpace: "nowrap",
            }}
          >
            Enterprise Supply Chain
          </div>
        </div>
      )}
    </div>
  );

  const menuElement = (
    <Menu
      theme="dark"
      mode="inline"
      selectedKeys={[selectedKey]}
      openKeys={collapsed && !isMobile ? undefined : openKeys}
      onOpenChange={(keys) => setOpenKeys(keys)}
      items={menuItems}
      onClick={handleMenuClick}
      style={{ borderInlineEnd: "none", paddingTop: 8 }}
    />
  );

  return (
    <Layout style={{ minHeight: "100vh" }}>
      {/* PC 端固定深色商业侧边栏 */}
      {!isMobile && (
        <Sider
          className="srm-sider"
          width={244}
          collapsedWidth={68}
          collapsible
          collapsed={collapsed}
          trigger={null}
          style={{
            position: "sticky",
            top: 0,
            height: "100vh",
            overflowY: "auto",
            zIndex: 20,
          }}
        >
          {renderBrand(collapsed)}
          {menuElement}
        </Sider>
      )}

      {/* 企微 H5 手机端抽屉菜单 */}
      {isMobile && (
        <Drawer
          placement="left"
          open={mobileDrawerOpen}
          onClose={() => setMobileDrawerOpen(false)}
          width={256}
          closable={false}
          styles={{
            body: {
              padding: 0,
              background: "linear-gradient(180deg, #0b1221 0%, #111c33 100%)",
            },
          }}
        >
          {renderBrand(false)}
          {menuElement}
        </Drawer>
      )}

      <Layout>
        {/* 商业级毛玻璃顶栏 */}
        <Header
          style={{
            height: 60,
            padding: isMobile ? "0 12px" : "0 24px",
            background: darkMode
              ? "rgba(20, 20, 20, 0.86)"
              : "rgba(255, 255, 255, 0.88)",
            backdropFilter: "blur(10px)",
            borderBottom: `1px solid ${token.colorBorderSecondary}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            position: "sticky",
            top: 0,
            zIndex: 15,
          }}
        >
          <Space size={12}>
            <Button
              type="text"
              icon={
                isMobile ? (
                  <MenuUnfoldOutlined />
                ) : collapsed ? (
                  <MenuUnfoldOutlined />
                ) : (
                  <MenuFoldOutlined />
                )
              }
              onClick={() =>
                isMobile
                  ? setMobileDrawerOpen(true)
                  : setCollapsed((c) => !c)
              }
              style={{ fontSize: 16 }}
            />

            {!isMobile && (
              <Input
                prefix={<SearchOutlined style={{ color: token.colorTextQuaternary }} />}
                placeholder="快捷搜索菜单、订单号、供应商..."
                variant="filled"
                style={{ width: 280, borderRadius: 999 }}
                allowClear
              />
            )}

            <Tag
              bordered={false}
              color={isMobile ? "green" : "blue"}
              icon={isMobile ? <MobileOutlined /> : <DesktopOutlined />}
              style={{ borderRadius: 999, padding: "2px 10px", margin: 0 }}
            >
              {isMobile ? "企微 H5" : "PC 桌面端"}
            </Tag>
          </Space>

          <Space size={isMobile ? 6 : 12}>
            <Tooltip title={darkMode ? "切换明亮模式" : "切换暗黑模式"}>
              <Button
                type="text"
                shape="circle"
                icon={darkMode ? <SunOutlined /> : <MoonOutlined />}
                onClick={onToggleDarkMode}
              />
            </Tooltip>

            <Popover
              placement="bottomRight"
              trigger="click"
              title="消息中心"
              content={
                <List
                  style={{ width: 290 }}
                  size="small"
                  dataSource={NOTIFICATIONS}
                  renderItem={(item) => (
                    <List.Item style={{ padding: "8px 0" }}>
                      <List.Item.Meta
                        title={
                          <Space size={6}>
                            <Tag color="blue" style={{ margin: 0 }}>
                              {item.type}
                            </Tag>
                            <Text style={{ fontSize: 13 }}>{item.title}</Text>
                          </Space>
                        }
                        description={
                          <Text type="secondary" style={{ fontSize: 12 }}>
                            {item.time}
                          </Text>
                        }
                      />
                    </List.Item>
                  )}
                />
              }
            >
              <Badge count={3} size="small" offset={[-2, 4]}>
                <Button type="text" shape="circle" icon={<BellOutlined />} />
              </Badge>
            </Popover>

            <Dropdown
              menu={{
                items: [
                  {
                    key: "info",
                    label: (
                      <div style={{ padding: "2px 0" }}>
                        <div style={{ fontWeight: 600 }}>
                          {user?.name ?? "采购管理员"}
                        </div>
                        <Text type="secondary" style={{ fontSize: 12 }}>
                          {user?.department ?? "供应链管理部"}
                        </Text>
                      </div>
                    ),
                    disabled: true,
                  },
                  { type: "divider" },
                  {
                    key: "clearDict",
                    icon: <SyncOutlined />,
                    label: "刷新字典缓存",
                    onClick: async () => {
                      await dictStore.clearCache();
                      message.success("已清空前后端数据字典缓存");
                    },
                  },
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
              <Space
                style={{
                  cursor: "pointer",
                  padding: "4px 8px",
                  borderRadius: 999,
                }}
              >
                <Avatar
                  size={30}
                  style={{
                    background:
                      "linear-gradient(135deg, #2563eb 0%, #0ea5e9 100%)",
                    fontWeight: 600,
                  }}
                >
                  {(user?.name ?? "管").slice(0, 1)}
                </Avatar>
                {!isMobile && (
                  <div style={{ lineHeight: 1.2 }}>
                    <div style={{ fontSize: 13, fontWeight: 600 }}>
                      {user?.name ?? "采购管理员"}
                    </div>
                  </div>
                )}
              </Space>
            </Dropdown>
          </Space>
        </Header>

        {/* 主内容区 */}
        <Content
          className="srm-content"
          style={{
            padding: 20,
            minHeight: "calc(100vh - 60px)",
            background: darkMode ? "#0d1117" : "#f1f5f9",
          }}
        >
          <div style={{ maxWidth: 1480, margin: "0 auto" }}>{children}</div>
        </Content>
      </Layout>
    </Layout>
  );
};
