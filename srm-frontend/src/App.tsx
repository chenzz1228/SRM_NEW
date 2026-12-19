import React from "react";
import { Authenticated, Refine } from "@refinedev/core";
import { ThemedLayoutV2, useNotificationProvider } from "@refinedev/antd";
import routerBindings, {
  CatchAllNavigate,
  DocumentTitleHandler,
  UnsavedChangesNotifier,
} from "@refinedev/react-router-v6";
import { App as AntdApp, ConfigProvider, Typography } from "antd";
import zhCN from "antd/locale/zh_CN";
import { BrowserRouter, Outlet, Route, Routes } from "react-router-dom";
import {
  AppstoreOutlined,
  DashboardOutlined,
  FileTextOutlined,
} from "@ant-design/icons";

import { dataProvider } from "./providers/dataProvider";
import { authProvider } from "./providers/authProvider";
import { AppHeader } from "./components/Header";
import { LoginPage } from "./pages/login";
import { DashboardPage } from "./pages/dashboard";
import { OrderListPage } from "./pages/orders/list";
import { LegacyBridgePage } from "./pages/legacy";

const { Text } = Typography;

export default function App() {
  return (
    <BrowserRouter>
      <ConfigProvider
        locale={zhCN}
        theme={{
          token: {
            colorPrimary: "#1677ff",
            borderRadius: 8,
          },
        }}
      >
        <AntdApp>
          <Refine
            dataProvider={dataProvider}
            authProvider={authProvider}
            routerProvider={routerBindings}
            notificationProvider={useNotificationProvider}
            resources={[
              {
                name: "dashboard",
                list: "/",
                meta: {
                  label: "工作台",
                  icon: <DashboardOutlined />,
                },
              },
              {
                name: "orders",
                list: "/orders",
                meta: {
                  label: "采购订单 (Demo)",
                  icon: <FileTextOutlined />,
                },
              },
              {
                name: "legacy",
                list: "/legacy",
                meta: {
                  label: "旧系统共存演示",
                  icon: <AppstoreOutlined />,
                },
              },
            ]}
            options={{
              syncWithLocation: true,
              warnWhenUnsavedChanges: true,
            }}
          >
            <Routes>
              <Route
                element={
                  <Authenticated
                    key="authenticated-routes"
                    fallback={<CatchAllNavigate to="/login" />}
                  >
                    <ThemedLayoutV2
                      Header={AppHeader}
                      Title={({ collapsed }) => (
                        <Text
                          strong
                          style={{
                            fontSize: collapsed ? 14 : 16,
                            color: "#1677ff",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {collapsed ? "SRM" : "Haosen SRM Next"}
                        </Text>
                      )}
                    >
                      <Outlet />
                    </ThemedLayoutV2>
                  </Authenticated>
                }
              >
                <Route index element={<DashboardPage />} />
                <Route path="/orders" element={<OrderListPage />} />
                <Route path="/legacy" element={<LegacyBridgePage />} />
              </Route>

              <Route path="/login" element={<LoginPage />} />
            </Routes>

            <UnsavedChangesNotifier />
            <DocumentTitleHandler />
          </Refine>
        </AntdApp>
      </ConfigProvider>
    </BrowserRouter>
  );
}
