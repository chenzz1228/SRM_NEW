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
import { BrowserRouter, Navigate, Outlet, Route, Routes } from "react-router-dom";

import { dataProvider } from "./providers/dataProvider";
import { authProvider } from "./providers/authProvider";
import { AppLayout } from "./components/AppLayout";
import { getSystemMenuResources } from "./config/systemMenus";
import { LoginPage } from "./pages/login";
import { RoleListPage } from "./pages/system/roles/list";
import { SystemPlaceholderPage } from "./pages/system/placeholder";
import { LogPage } from "./pages/system/logs";
import { DictPage } from "./pages/system/dict";
import { OrganizationPage } from "./pages/system/org";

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
            resources={[...getSystemMenuResources()]}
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
                <Route index element={<Navigate to="/system/3" replace />} />
                <Route path="/system/3" element={<RoleListPage />} />
                <Route path="/system/5" element={<DictPage />} />
                <Route path="/system/1000000491" element={<OrganizationPage />} />
                <Route path="/system/154" element={<LogPage key="login" kind="login" />} />
                <Route path="/system/1000000485" element={<LogPage key="operation" kind="operation" />} />
                <Route path="/system/153" element={<LogPage key="sap" kind="sap" />} />
                <Route path="/system/152" element={<LogPage key="oa" kind="oa" />} />
                <Route path="/system/1000059556" element={<LogPage key="image" kind="image" />} />
                <Route
                  path="/system/:menuId"
                  element={<SystemPlaceholderPage />}
                />
                <Route path="*" element={<Navigate to="/system/3" replace />} />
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
