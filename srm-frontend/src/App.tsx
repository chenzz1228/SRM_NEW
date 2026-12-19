import React, { useState } from "react";
import { Authenticated, Refine } from "@refinedev/core";
import { useNotificationProvider } from "@refinedev/antd";
import routerBindings, {
  CatchAllNavigate,
  DocumentTitleHandler,
  UnsavedChangesNotifier,
} from "@refinedev/react-router-v6";
import { App as AntdApp, ConfigProvider, theme } from "antd";
import zhCN from "antd/locale/zh_CN";
import { BrowserRouter, Outlet, Route, Routes } from "react-router-dom";

import { dataProvider } from "./providers/dataProvider";
import { authProvider } from "./providers/authProvider";
import { AppLayout } from "./components/AppLayout";
import { getSystemMenuResources } from "./config/systemMenus";
import { LoginPage } from "./pages/login";
import { DashboardPage } from "./pages/dashboard";
import { OrderListPage } from "./pages/orders/list";
import { LegacyBridgePage } from "./pages/legacy";
import { RoleListPage } from "./pages/system/roles/list";
import { SystemPlaceholderPage } from "./pages/system/placeholder";

export default function App() {
  const [darkMode, setDarkMode] = useState(false);

  return (
    <BrowserRouter>
      <ConfigProvider
        locale={zhCN}
        theme={{
          algorithm: darkMode ? theme.darkAlgorithm : theme.defaultAlgorithm,
          token: {
            colorPrimary: "#2563eb",
            colorInfo: "#2563eb",
            borderRadius: 10,
            fontSize: 14,
          },
          components: {
            Card: {
              borderRadiusLG: 12,
            },
            Table: {
              headerBg: darkMode ? "#1e293b" : "#f8fafc",
              headerColor: darkMode ? "#e2e8f0" : "#334155",
              rowHoverBg: darkMode ? "#1e293b" : "#f1f5f9",
            },
            Button: {
              borderRadius: 8,
            },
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
              { name: "dashboard", list: "/", meta: { label: "协同工作台" } },
              { name: "orders", list: "/orders", meta: { label: "采购订单" } },
              { name: "legacy", list: "/legacy", meta: { label: "旧系统共存" } },
              ...getSystemMenuResources(),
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
                    <AppLayout
                      darkMode={darkMode}
                      onToggleDarkMode={() => setDarkMode((d) => !d)}
                    >
                      <Outlet />
                    </AppLayout>
                  </Authenticated>
                }
              >
                <Route index element={<DashboardPage />} />
                <Route path="/orders" element={<OrderListPage />} />
                <Route path="/legacy" element={<LegacyBridgePage />} />
                <Route path="/system/3" element={<RoleListPage />} />
                <Route
                  path="/system/:menuId"
                  element={<SystemPlaceholderPage />}
                />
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
