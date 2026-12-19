import React from "react";

import {
  SettingOutlined,
  ApartmentOutlined,
  BookOutlined,
  FolderOutlined,
  FileSearchOutlined,
  UserOutlined,
  TeamOutlined,
} from "@ant-design/icons";



/**
 * 静态固化的「系统管理」菜单树（来源：SRM 测试库 haosen_srm.sp_resources）
 * 当前迁移「用户管理」「角色管理」「字典管理」「组织机构」与「日志管理」核心功能。
 */
export const SYSTEM_MENU_TREE = {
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
      id: "5",
      name: "字典管理",
      reskey: "dicManager",
      legacyUrl: "/dic/dicTypeList",
    },
    {
      id: "1000000491",
      name: "组织机构",
      reskey: "organization",
      legacyUrl: "/organization/listUI",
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

const MENU_ICONS = {
  "1": React.createElement(SettingOutlined),
  "1000000491": React.createElement(ApartmentOutlined),
  "2": React.createElement(UserOutlined),
  "3": React.createElement(TeamOutlined),
  "5": React.createElement(BookOutlined),
  "151": React.createElement(FileSearchOutlined),
};



const menuLookupMap = new Map();

function flattenAndBuild(
  node,
  parentResourceName,
  breadcrumb,
  out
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

let cachedResources = null;

/** 生成 Refine 左侧树形菜单 resources */
export function getSystemMenuResources() {
  if (!cachedResources) {
    cachedResources = [];
    flattenAndBuild(SYSTEM_MENU_TREE, undefined, [], cachedResources);
  }
  return cachedResources;
}

/** 按菜单 ID 查找菜单元信息（供占位页展示） */
export function findSystemMenuById(id) {
  if (!cachedResources) {
    getSystemMenuResources();
  }
  return id ? menuLookupMap.get(id) : undefined;
}
