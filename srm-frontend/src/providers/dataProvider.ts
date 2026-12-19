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

let mockIdSeq = 1005;

export let isUsingMockBackend = false;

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
    throw new Error(`HTTP ${res.status}`);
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

    let keyword = "";
    let status = "";
    filters?.forEach((f) => {
      if ("field" in f && f.value !== undefined && f.value !== null && f.value !== "") {
        if (f.field === "keyword") keyword = String(f.value);
        if (f.field === "status") status = String(f.value);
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
      const filtered = mockOrders.filter((item) => {
        const matchStatus = !status || item.status === status;
        const kw = keyword.toLowerCase();
        const matchKw =
          !kw ||
          item.orderNo.toLowerCase().includes(kw) ||
          item.supplierName.toLowerCase().includes(kw) ||
          item.supplierCode.toLowerCase().includes(kw);
        return matchStatus && matchKw;
      });
      const start = (page - 1) * pageSize;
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
    } catch {
      isUsingMockBackend = true;
      const v = variables as Partial<PurchaseOrder>;
      const created: PurchaseOrder = {
        id: ++mockIdSeq,
        orderNo: v.orderNo || `PO202612${String(mockIdSeq).padStart(4, "0")}`,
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
    } catch {
      isUsingMockBackend = true;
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
    } catch {
      isUsingMockBackend = true;
      mockOrders = mockOrders.filter((item) => String(item.id) !== String(id));
      return { data: { id } as any };
    }
  },
};
