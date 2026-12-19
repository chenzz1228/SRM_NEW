import React, { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import { Button, Dropdown, Grid, Tabs, Tooltip, message } from "antd";
import {
  ApartmentOutlined,
  BookOutlined,
  FileSearchOutlined,
  MoreOutlined,
  ReloadOutlined,
  SettingOutlined,
  TeamOutlined,
  UserOutlined,
} from "@ant-design/icons";
import { useLocation, useNavigate, useOutlet } from "react-router-dom";
import { findSystemMenuById } from "../config/systemMenus";

const STORAGE_KEY = "srm_open_tabs_v1";
const MAX_TABS = 10;

function getTabIcon(pathname) {
  const menuId = pathname.match(/^\/system\/([^/]+)/)?.[1];
  const iconMap = {
    "2": <UserOutlined />,
    "3": <TeamOutlined />,
    "5": <BookOutlined />,
    "1000000491": <ApartmentOutlined />,
    "154": <FileSearchOutlined />,
    "1000000485": <FileSearchOutlined />,
    "153": <FileSearchOutlined />,
    "152": <FileSearchOutlined />,
    "1000059556": <FileSearchOutlined />,
  };
  return iconMap[menuId] || <SettingOutlined />;
}

function readStoredTabs() {
  try {
    const stored = sessionStorage.getItem(STORAGE_KEY);
    const parsed = stored ? JSON.parse(stored) : [];
    if (!Array.isArray(parsed)) return [];
    const unique = new Map();
    parsed.forEach((tab) => {
      if (tab && typeof tab.key === "string" && tab.key.startsWith("/")) {
        unique.set(tab.key, {
          key: tab.key,
          label: typeof tab.label === "string" && tab.label ? tab.label : getTabLabel(tab.key),
        });
      }
    });
    return Array.from(unique.values()).slice(-MAX_TABS);
  } catch {
    return [];
  }
}

function getTabLabel(pathname) {
  const menuId = pathname.match(/^\/system\/([^/]+)/)?.[1];
  const menu = menuId ? findSystemMenuById(menuId) : undefined;
  if (menu?.name) return menu.name;
  return pathname === "/" ? "协同工作台" : pathname.split("/").filter(Boolean).pop() || "当前页面";
}

export const TabBar = forwardRef(function TabBar({ darkMode = false }, ref) {
  const outlet = useOutlet();
  const location = useLocation();
  const navigate = useNavigate();
  const screens = Grid.useBreakpoint();
  const pathname = location.pathname;
  const cacheRef = useRef(new Map());
  const refreshKeysRef = useRef(new Map());
  const pendingRefreshRef = useRef(null);
  const skipAutoOpenRef = useRef(false);
  const closingKeyRef = useRef(null);
  const [tabs, setTabs] = useState(readStoredTabs);
  const [, setRenderTick] = useState(0);

  const currentRefreshKey = refreshKeysRef.current.get(pathname) || 0;
  const currentCache = cacheRef.current.get(pathname);
  if (outlet && (!currentCache || currentCache.refreshKey !== currentRefreshKey)) {
    cacheRef.current.set(pathname, { element: outlet, refreshKey: currentRefreshKey });
  }

  useImperativeHandle(ref, () => ({
    clearTabs() {
      skipAutoOpenRef.current = true;
      cacheRef.current.clear();
      refreshKeysRef.current.clear();
      pendingRefreshRef.current = null;
      sessionStorage.removeItem(STORAGE_KEY);
      setTabs([]);
    },
  }), []);

  useEffect(() => {
    if (closingKeyRef.current && closingKeyRef.current !== pathname) {
      closingKeyRef.current = null;
    }
    if (
      skipAutoOpenRef.current ||
      !pathname ||
      pathname === "/login" ||
      closingKeyRef.current === pathname
    ) {
      return;
    }
    if (tabs.some((tab) => tab.key === pathname)) return;

    const nextTabs = [...tabs, { key: pathname, label: getTabLabel(pathname) }];
    while (nextTabs.length > MAX_TABS) {
      const evictedIndex = nextTabs.findIndex((tab) => tab.key !== pathname);
      if (evictedIndex < 0) break;
      const [evicted] = nextTabs.splice(evictedIndex, 1);
      cacheRef.current.delete(evicted.key);
      refreshKeysRef.current.delete(evicted.key);
      message.info("已自动关闭最早打开的页签");
    }
    setTabs(nextTabs);
  }, [pathname, tabs]);

  useEffect(() => {
    if (tabs.length === 0) {
      sessionStorage.removeItem(STORAGE_KEY);
      return;
    }
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(tabs));
  }, [tabs]);

  const refreshTab = (targetKey) => {
    if (targetKey !== pathname) {
      pendingRefreshRef.current = targetKey;
      navigate(targetKey);
      return;
    }
    cacheRef.current.delete(targetKey);
    refreshKeysRef.current.set(targetKey, (refreshKeysRef.current.get(targetKey) || 0) + 1);
    setRenderTick((value) => value + 1);
    message.success("当前页已刷新");
  };

  useEffect(() => {
    if (pendingRefreshRef.current !== pathname) return;
    pendingRefreshRef.current = null;
    refreshTab(pathname);
  }, [pathname]);

  const closeTab = (targetKey) => {
    if (tabs.length <= 1) return;
    const targetIndex = tabs.findIndex((tab) => tab.key === targetKey);
    if (targetIndex < 0) return;
    const nextTabs = tabs.filter((tab) => tab.key !== targetKey);
    cacheRef.current.delete(targetKey);
    refreshKeysRef.current.delete(targetKey);
    setTabs(nextTabs);
    if (targetKey === pathname) {
      closingKeyRef.current = targetKey;
      const nextTab = nextTabs[targetIndex] || nextTabs[targetIndex - 1];
      if (nextTab) navigate(nextTab.key);
    }
  };

  const closeOthers = (targetKey) => {
    const keepTab = tabs.find((tab) => tab.key === targetKey);
    if (!keepTab) return;
    tabs.forEach((tab) => {
      if (tab.key !== targetKey) {
        cacheRef.current.delete(tab.key);
        refreshKeysRef.current.delete(tab.key);
      }
    });
    setTabs([keepTab]);
    if (pathname !== targetKey) {
      closingKeyRef.current = pathname;
      navigate(targetKey);
    }
  };

  const closeSide = (targetKey, side) => {
    const targetIndex = tabs.findIndex((tab) => tab.key === targetKey);
    if (targetIndex < 0) return;
    const removed = side === "left" ? tabs.slice(0, targetIndex) : tabs.slice(targetIndex + 1);
    if (removed.length === 0) return;
    const removedKeys = new Set(removed.map((tab) => tab.key));
    removed.forEach((tab) => {
      cacheRef.current.delete(tab.key);
      refreshKeysRef.current.delete(tab.key);
    });
    const nextTabs = tabs.filter((tab) => !removedKeys.has(tab.key));
    setTabs(nextTabs);
    if (!nextTabs.some((tab) => tab.key === pathname)) {
      closingKeyRef.current = pathname;
      navigate(targetKey);
    }
  };

  const closeAll = () => closeOthers(pathname);

  const getActionItems = (targetKey) => [
    {
      key: "refresh",
      icon: <ReloadOutlined />,
      label: "刷新当前页",
      onClick: () => refreshTab(targetKey),
    },
    { type: "divider" },
    {
      key: "close",
      label: "关闭当前",
      disabled: tabs.length <= 1,
      onClick: () => closeTab(targetKey),
    },
    {
      key: "closeOthers",
      label: "关闭其他",
      disabled: tabs.length <= 1,
      onClick: () => closeOthers(targetKey),
    },
    {
      key: "closeLeft",
      label: "关闭左侧",
      disabled: tabs.findIndex((tab) => tab.key === targetKey) <= 0,
      onClick: () => closeSide(targetKey, "left"),
    },
    {
      key: "closeRight",
      label: "关闭右侧",
      disabled: tabs.findIndex((tab) => tab.key === targetKey) < 0 || tabs.findIndex((tab) => tab.key === targetKey) >= tabs.length - 1,
      onClick: () => closeSide(targetKey, "right"),
    },
    {
      key: "closeAll",
      label: "关闭全部",
      disabled: tabs.length <= 1,
      onClick: closeAll,
    },
  ];

  const tabItems = tabs.map((tab) => {
    const isActive = tab.key === pathname;
    return {
      key: tab.key,
      closable: tabs.length > 1,
      label: (
        <Dropdown trigger={["contextMenu"]} menu={{ items: getActionItems(tab.key) }}>
          <span className="srm-tab-label">
            {isActive ? <span className="srm-tab-dot" /> : getTabIcon(tab.key)}
            <span>{tab.label}</span>
          </span>
        </Dropdown>
      ),
    };
  });

  const cachedPages = tabs
    .map((tab) => ({ tab, cached: cacheRef.current.get(tab.key) }))
    .filter(({ cached }) => cached)
    .map(({ tab, cached }) => (
      <div
        key={`${tab.key}:${cached.refreshKey}`}
        style={{ display: tab.key === pathname ? "block" : "none" }}
        aria-hidden={tab.key === pathname ? undefined : true}
      >
        {cached.element}
      </div>
    ));

  if (!screens.md) {
    return <div className="srm-tab-content">{outlet}</div>;
  }

  return (
    <>
      <div
        className={`srm-tabs-shell${darkMode ? " srm-tabs-dark" : ""}`}
        style={{
          background: darkMode ? "#111827" : "#e8eef6",
        }}
      >
        <Tabs
          className="srm-tabs"
          type="editable-card"
          hideAdd
          size="small"
          activeKey={pathname}
          items={tabItems}
          onChange={(key) => navigate(key)}
          onEdit={(targetKey, action) => {
            if (action === "remove") closeTab(targetKey);
          }}
          tabBarExtraContent={{
            right: (
              <div className="srm-tab-actions">
                <Tooltip title="刷新当前页">
                  <Button type="text" size="small" icon={<ReloadOutlined />} onClick={() => refreshTab(pathname)} />
                </Tooltip>
                <Dropdown trigger={["click"]} menu={{ items: getActionItems(pathname) }}>
                  <Tooltip title="更多操作">
                    <Button type="text" size="small" icon={<MoreOutlined />} />
                  </Tooltip>
                </Dropdown>
              </div>
            ),
          }}
        />
      </div>
      <div className="srm-tab-content">{cachedPages}</div>
    </>
  );
});

