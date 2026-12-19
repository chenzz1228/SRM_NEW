import type { DataProvider, BaseRecord } from "@refinedev/core";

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

      return { data: [], total: 0 };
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
      return { data: {} as any };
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
      return { data: variables as any };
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
      return { data: variables as any };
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
      return { data: { id } as any };
    }
  },
};
