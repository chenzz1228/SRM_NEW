import React from "react";
import type { IResourceItem } from "@refinedev/core";
import {
  SettingOutlined,
  FolderOutlined,
  FileSearchOutlined,
  UserOutlined,
  TeamOutlined,
} from "@ant-design/icons";

export interface StaticMenuItem {
  /** 对应老 SRM sp_resources.id */
  id: string;
  /** 菜单显示名称 */
  name: string;
  /** 对应老 SRM sp_resources.reskey */
  reskey: string;
  /** 对应老 SRM sp_resources.resurl（后期逐页迁移对照用） */
  legacyUrl?: string;
  /** 子菜单 */
  children?: StaticMenuItem[];
}

/**
 * 静态固化的「系统管理」菜单树（来源：SRM 测试库 haosen_srm.sp_resources）
 * 当前仅保留「用户管理」与「日志管理」，后续按需逐步扩展。
 */
export const SYSTEM_MENU_TREE: StaticMenuItem = {
  id: "1",
  name: "系统管理",
  reskey: "System Set",
  legacyUrl: "system",
  children: [
    {
      id: "2",
      name: "用户管理",
      reskey: "用户管理",
      legacyUrl: "/user/list",
    },
    {
      id: "3",
      name: "角色管理",
      reskey: "角色管理",
      legacyUrl: "/role/list",
    },
    {
      id: "151",
      name: "日志管理",
      reskey: "Log Manage",
      legacyUrl: "/log/list",
      children: [
        {
          id: "154",
          name: "登录日志",
          reskey: "system.log.login.index",
          legacyUrl: "/system/log/login/index",
        },
        {
          id: "1000000485",
          name: "操作日志",
          reskey: "system.log.opt.index",
          legacyUrl: "/system/log/opt/index",
        },
        {
          id: "153",
          name: "SAP接口日志",
          reskey: "system.log.sap.index",
          legacyUrl: "/system/log/sap/index",
        },
        {
          id: "152",
          name: "OA接口日志",
          reskey: "system.log.oa.index",
          legacyUrl: "/system/log/oa/index",
        },
        {
          id: "1000059556",
          name: "影像接口日志",
          reskey: "system.log.ps.index",
          legacyUrl: "/ps/log/page/index",
        },
      ],
    },
  ],
};

const MENU_ICONS: Record<string, React.ReactNode> = {
  "1": React.createElement(SettingOutlined),
  "2": React.createElement(UserOutlined),
  "3": React.createElement(TeamOutlined),
  "151": React.createElement(FileSearchOutlined),
};

export interface FlattenedMenuMeta extends StaticMenuItem {
  breadcrumb: string[];
}

const menuLookupMap = new Map<string, FlattenedMenuMeta>();

function flattenAndBuild(
  node: StaticMenuItem,
  parentResourceName: string | undefined,
  breadcrumb: string[],
  out: IResourceItem[]
) {
  const resourceName = `sys_${node.id}`;
  const currentBreadcrumb = [...breadcrumb, node.name];
  const hasChildren = Boolean(node.children && node.children.length > 0);

  menuLookupMap.set(node.id, { ...node, breadcrumb: currentBreadcrumb });

  out.push({
    name: resourceName,
    ...(hasChildren ? {} : { list: `/system/${node.id}` }),
    meta: {
      label: node.name,
      ...(parentResourceName ? { parent: parentResourceName } : {}),
      ...(MENU_ICONS[node.id]
        ? { icon: MENU_ICONS[node.id] }
        : hasChildren
          ? { icon: React.createElement(FolderOutlined) }
          : {}),
    },
  });

  node.children?.forEach((child) =>
    flattenAndBuild(child, resourceName, currentBreadcrumb, out)
  );
}

let cachedResources: IResourceItem[] | null = null;

/** 生成 Refine 左侧树形菜单 resources */
export function getSystemMenuResources(): IResourceItem[] {
  if (!cachedResources) {
    cachedResources = [];
    flattenAndBuild(SYSTEM_MENU_TREE, undefined, [], cachedResources);
  }
  return cachedResources;
}

/** 按菜单 ID 查找菜单元信息（供占位页展示） */
export function findSystemMenuById(id?: string): FlattenedMenuMeta | undefined {
  if (!cachedResources) {
    getSystemMenuResources();
  }
  return id ? menuLookupMap.get(id) : undefined;
}
