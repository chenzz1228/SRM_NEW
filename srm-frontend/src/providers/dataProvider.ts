import type { DataProvider, BaseRecord } from "@refinedev/core";

export interface PurchaseOrder extends BaseRecord {
  id: number;
  orderNo: string;
  supplierCode: string;
  supplierName: string;
  purchaseGroup: string;
  taxAmount: number;
  currency: string;
  status: "DRAFT" | "PENDING" | "APPROVED" | "CONFIRMED";
  buyer: string;
  deliveryDate: string;
  remark?: string;
}

export interface RoleRecord extends BaseRecord {
  id: number;
  name: string;
  rolekey: string;
  type: number; // 0: 内部角色, 1: 供应商角色
  isvalid: number; // 0: 启用, 1: 停用
  supplierShow: number; // 0: 否, 1: 是
  description?: string;
  remark?: string;
  /** 供应商类别（逗号分隔，dic: supplier_genre） */
  supplierGenre?: string;
  /** GMP部门（逗号分隔，dic: gmp_dept） */
  orgCodeGmp?: string;
  /** 非GMP部门（逗号分隔，dic: fgmp_dept） */
  orgCode?: string;
  /** 营销中心（逗号分隔，dic: marketing） */
  marketing?: string;
}

// 后端未启动时的内置演示数据（后端启动后自动切真实 Java 21 API）
let mockOrders: PurchaseOrder[] = [
  {
    id: 1001,
    orderNo: "PO2026120001",
    supplierCode: "SUP00102",
    supplierName: "江苏恒瑞医药包装有限公司",
    purchaseGroup: "原料采购组",
    taxAmount: 128500.0,
    currency: "CNY",
    status: "APPROVED",
    buyer: "张三",
    deliveryDate: "2026-12-28",
    remark: "常规包材季度补货",
  },
  {
    id: 1002,
    orderNo: "PO2026120002",
    supplierCode: "SUP00215",
    supplierName: "上海迈瑞精密仪器有限公司",
    purchaseGroup: "设备采购组",
    taxAmount: 456000.0,
    currency: "CNY",
    status: "PENDING",
    buyer: "李四",
    deliveryDate: "2027-01-10",
    remark: "研发实验室分析设备",
  },
  {
    id: 1003,
    orderNo: "PO2026120003",
    supplierCode: "SUP00388",
    supplierName: "苏州金宏气体股份有限公司",
    purchaseGroup: "综合采购组",
    taxAmount: 63200.5,
    currency: "CNY",
    status: "DRAFT",
    buyer: "王五",
    deliveryDate: "2026-12-25",
    remark: "高纯氮气月度采购",
  },
  {
    id: 1004,
    orderNo: "PO2026120004",
    supplierCode: "SUP00419",
    supplierName: "国药控股化学试剂有限公司",
    purchaseGroup: "研发采购组",
    taxAmount: 89400.0,
    currency: "CNY",
    status: "CONFIRMED",
    buyer: "赵六",
    deliveryDate: "2027-01-05",
    remark: "临床批次试剂",
  },
  {
    id: 1005,
    orderNo: "PO2026120005",
    supplierCode: "SUP00501",
    supplierName: "无锡药明康德新药开发有限公司",
    purchaseGroup: "外包服务组",
    taxAmount: 320000.0,
    currency: "CNY",
    status: "PENDING",
    buyer: "张三",
    deliveryDate: "2027-01-18",
    remark: "委托检测服务单",
  },
];

let mockRoles: RoleRecord[] = [
  {
    id: 1,
    name: "管理员",
    rolekey: "admin",
    type: 0,
    isvalid: 0,
    supplierShow: 0,
    description: "测试",
    remark: "内置角色",
    supplierGenre: "0,1",
    orgCodeGmp: "1,2,3",
    orgCode: "2,11",
    marketing: "1",
  },
  {
    id: 2160,
    name: "招投标-招标员",
    rolekey: "bid_person",
    type: 0,
    isvalid: 0,
    supplierShow: 0,
    description: "招投标-招标员",
    supplierGenre: "0,1,5",
    orgCodeGmp: "1,2",
    orgCode: "2",
  },
  {
    id: 2211,
    name: "供应商",
    rolekey: "supplier_role",
    type: 0,
    isvalid: 0,
    supplierShow: 0,
    description: "供应商",
  },
  {
    id: 2221,
    name: "招投标-评分专家",
    rolekey: "bid_ex",
    type: 0,
    isvalid: 0,
    supplierShow: 0,
    description: "招投标-评分专家",
  },
  {
    id: 2222,
    name: "招投标-评分审核",
    rolekey: "bid_scoreappr",
    type: 0,
    isvalid: 0,
    supplierShow: 0,
    description: "招投标-评分审核",
  },
  {
    id: 2223,
    name: "招投标-开标",
    rolekey: "bid_open",
    type: 0,
    isvalid: 0,
    supplierShow: 0,
    description: "招投标-开标",
  },
  {
    id: 2224,
    name: "询报价-询价员",
    rolekey: "quota",
    type: 0,
    isvalid: 0,
    supplierShow: 0,
    description: "询报价-询价员",
  },
  {
    id: 2225,
    name: "物料认证",
    rolekey: "material_authentication",
    type: 0,
    isvalid: 0,
    supplierShow: 0,
    description: "供应商物料 和外包物料认证",
  },
];

let mockOrderIdSeq = 1005;
let mockRoleIdSeq = 3000;

export let isUsingMockBackend = false;

class ApiBusinessError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
  const token = localStorage.getItem("srm_token");
  const res = await fetch(url, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init?.headers || {}),
    },
  });
  if (!res.ok) {
    // 4xx/5xx 表示后端已在线，属于业务校验或权限错误（如角色重复、只读账号无写权限），直接透传不降级为 Mock
    let errMsg = `请求失败 (HTTP ${res.status})`;
    try {
      const errBody = await res.json();
      if (errBody?.message) errMsg = errBody.message;
      else if (errBody?.error) errMsg = errBody.error;
    } catch {
      // ignore non-json error body
    }
    throw new ApiBusinessError(res.status, errMsg);
  }
  isUsingMockBackend = false;
  return res.json() as Promise<T>;
}

export const dataProvider: DataProvider = {
  getApiUrl: () => "/api",

  getList: async ({ resource, pagination, filters }) => {
    const page = pagination?.current ?? 1;
    const pageSize = pagination?.pageSize ?? 10;

    const params = new URLSearchParams({
      page: String(page),
      pageSize: String(pageSize),
    });

    const filterMap: Record<string, string> = {};
    filters?.forEach((f) => {
      if ("field" in f && f.value !== undefined && f.value !== null && f.value !== "") {
        filterMap[f.field] = String(f.value);
        params.set(f.field, String(f.value));
      }
    });

    try {
      const json = await fetchJson<{ data: any[]; total: number }>(
        `/api/${resource}?${params.toString()}`
      );
      return { data: json.data, total: json.total };
    } catch {
      isUsingMockBackend = true;
      const start = (page - 1) * pageSize;

      if (resource === "roles") {
        const nameKw = (filterMap.name || "").toLowerCase();
        const keyKw = (filterMap.rolekey || "").toLowerCase();
        const descKw = (filterMap.description || "").toLowerCase();
        const filtered = mockRoles.filter((item) => {
          const matchName = !nameKw || item.name.toLowerCase().includes(nameKw);
          const matchKey = !keyKw || item.rolekey.toLowerCase().includes(keyKw);
          const matchDesc =
            !descKw || (item.description || "").toLowerCase().includes(descKw);
          return matchName && matchKey && matchDesc;
        });
        return {
          data: filtered.slice(start, start + pageSize) as any,
          total: filtered.length,
        };
      }

      const kw = (filterMap.keyword || "").toLowerCase();
      const filtered = mockOrders.filter((item) => {
        const matchStatus = !filterMap.status || item.status === filterMap.status;
        const matchKw =
          !kw ||
          item.orderNo.toLowerCase().includes(kw) ||
          item.supplierName.toLowerCase().includes(kw) ||
          item.supplierCode.toLowerCase().includes(kw);
        return matchStatus && matchKw;
      });
      return {
        data: filtered.slice(start, start + pageSize) as any,
        total: filtered.length,
      };
    }
  },

  getOne: async ({ resource, id }) => {
    try {
      const data = await fetchJson<any>(`/api/${resource}/${id}`);
      return { data };
    } catch {
      isUsingMockBackend = true;
      if (resource === "roles") {
        const found = mockRoles.find((r) => String(r.id) === String(id));
        return { data: (found || mockRoles[0]) as any };
      }
      const found = mockOrders.find((o) => String(o.id) === String(id));
      return { data: (found || mockOrders[0]) as any };
    }
  },

  create: async ({ resource, variables }) => {
    try {
      const data = await fetchJson<any>(`/api/${resource}`, {
        method: "POST",
        body: JSON.stringify(variables),
      });
      return { data };
    } catch (err) {
      if (err instanceof ApiBusinessError) throw err;
      isUsingMockBackend = true;
      if (resource === "roles") {
        const v = variables as Partial<RoleRecord>;
        const created: RoleRecord = {
          id: ++mockRoleIdSeq,
          name: v.name || "未命名角色",
          rolekey: v.rolekey || `role_${mockRoleIdSeq}`,
          type: Number(v.type ?? 0),
          isvalid: Number(v.isvalid ?? 0),
          supplierShow: Number(v.supplierShow ?? 0),
          description: v.description || "",
          remark: v.remark || "",
        };
        mockRoles = [created, ...mockRoles];
        return { data: created as any };
      }

      const v = variables as Partial<PurchaseOrder>;
      const created: PurchaseOrder = {
        id: ++mockOrderIdSeq,
        orderNo: v.orderNo || `PO202612${String(mockOrderIdSeq).padStart(4, "0")}`,
        supplierCode: v.supplierCode || "SUP00999",
        supplierName: v.supplierName || "新供应商",
        purchaseGroup: v.purchaseGroup || "综合采购组",
        taxAmount: Number(v.taxAmount || 0),
        currency: v.currency || "CNY",
        status: (v.status as PurchaseOrder["status"]) || "DRAFT",
        buyer: v.buyer || "采购管理员",
        deliveryDate: v.deliveryDate || "2027-01-30",
        remark: v.remark || "",
      };
      mockOrders = [created, ...mockOrders];
      return { data: created as any };
    }
  },

  update: async ({ resource, id, variables }) => {
    try {
      const data = await fetchJson<any>(`/api/${resource}/${id}`, {
        method: "PUT",
        body: JSON.stringify(variables),
      });
      return { data };
    } catch (err) {
      if (err instanceof ApiBusinessError) throw err;
      isUsingMockBackend = true;
      if (resource === "roles") {
        const v = variables as Partial<RoleRecord>;
        mockRoles = mockRoles.map((item) =>
          String(item.id) === String(id) ? { ...item, ...v } : item
        );
        const updated = mockRoles.find((item) => String(item.id) === String(id));
        return { data: updated as any };
      }

      const v = variables as Partial<PurchaseOrder>;
      mockOrders = mockOrders.map((item) =>
        String(item.id) === String(id) ? { ...item, ...v } : item
      );
      const updated = mockOrders.find((item) => String(item.id) === String(id));
      return { data: updated as any };
    }
  },

  deleteOne: async ({ resource, id }) => {
    try {
      const data = await fetchJson<any>(`/api/${resource}/${id}`, {
        method: "DELETE",
      });
      return { data };
    } catch (err) {
      if (err instanceof ApiBusinessError) throw err;
      isUsingMockBackend = true;
      if (resource === "roles") {
        mockRoles = mockRoles.filter((item) => String(item.id) !== String(id));
        return { data: { id } as any };
      }
      mockOrders = mockOrders.filter((item) => String(item.id) !== String(id));
      return { data: { id } as any };
    }
  },
};
