const TOKEN_KEY = "srm_token";

const FALLBACK_ITEMS = {
  supplier_genre: [
    ["0", "GMP供应商"],
    ["1", "非GMP供应商"],
    ["2", "酒店供应商"],
    ["3", "广告设计搭建供应商"],
    ["4", "会务服务供应商"],
    ["5", "GSP供应商"],
    ["6", "个人"],
    ["7", "境外"],
  ],
  gmp_dept: [
    ["1", "豪森药业原料事业部"],
    ["2", "豪森药业制剂事业部"],
    ["3", "豪森药业研发事业部"],
    ["4", "恒邦药业生产事业部"],
    ["5", "恒邦药业研发事业部"],
  ],
  fgmp_dept: [
    ["1", "部门负责人（兼职）"],
    ["2", "豪森药业招标办"],
    ["3", "会务&合规"],
    ["4", "对外合作部"],
    ["5", "办公室"],
    ["6", "内控内审中心"],
    ["7", "人力资源战略发展中心"],
    ["8", "财务发展中心"],
    ["9", "证券事务与法务部"],
    ["10", "政策事务中心"],
    ["11", "信息管理中心"],
    ["12", "行政部"],
    ["13", "品牌管理部"],
  ],
  marketing: [
    ["1", "业务管理部"],
    ["2", "会务中心"],
  ],
};

let mockTypeId = 8;
let mockItemId = 100;
let mockTypes = Object.entries(FALLBACK_ITEMS).map(([value, items], index) => ({
  dictTypeId: mockTypeId + index,
  dictTypeName: {
    supplier_genre: "供应商类别",
    gmp_dept: "GMP 部门",
    fgmp_dept: "非 GMP 部门",
    marketing: "营销中心",
  }[value],
  dictTypeValue: value,
  remark: "系统公共数据字典",
  dictTypeState: "U",
  lastModify: new Date().toISOString(),
  itemCount: items.length,
}));

let mockItems = Object.fromEntries(
  Object.entries(FALLBACK_ITEMS).map(([type, items], typeIndex) => [
    mockTypeId + typeIndex,
    items.map(([value, label], index) => ({
      itemId: mockItemId + typeIndex * 100 + index,
      dictTypeId: mockTypeId + typeIndex,
      itemCode: "",
      itemName: label,
      enName: "",
      itemValue: value,
      itemDescription: "",
      remark: "",
      itemState: "U",
      lastModify: new Date().toISOString(),
    })),
  ])
);

function networkError(message) {
  const error = new Error(message);
  error.network = true;
  return error;
}

async function requestJson(url, init) {
  let response;
  try {
    const token = localStorage.getItem(TOKEN_KEY);
    response = await fetch(url, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(init?.headers || {}),
      },
    });
  } catch {
    throw networkError("后端服务暂不可用");
  }

  if (!response.ok) {
    let message = `请求失败（HTTP ${response.status}）`;
    try {
      const body = await response.json();
      message = body?.message || body?.error || message;
    } catch {
      // ignore non-json error body
    }
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }
  return response.status === 204 ? null : response.json();
}

function filterTypes(params) {
  const name = (params.dictTypeName || "").trim().toLowerCase();
  const value = (params.dictTypeValue || "").trim().toLowerCase();
  const filtered = mockTypes.filter((item) =>
    (!name || item.dictTypeName.toLowerCase().includes(name)) &&
    (!value || item.dictTypeValue.toLowerCase().includes(value))
  );
  const page = Math.max(Number(params.page) || 1, 1);
  const pageSize = Math.max(Number(params.pageSize) || 10, 1);
  const start = (page - 1) * pageSize;
  return {
    data: filtered.slice(start, start + pageSize),
    total: filtered.length,
    page,
    pageSize,
    mock: true,
  };
}

function getMockType(typeId) {
  return mockTypes.find((item) => String(item.dictTypeId) === String(typeId));
}

export async function listDictTypes(params) {
  const query = new URLSearchParams({
    page: String(params.page),
    pageSize: String(params.pageSize),
    ...(params.dictTypeName ? { dictTypeName: params.dictTypeName } : {}),
    ...(params.dictTypeValue ? { dictTypeValue: params.dictTypeValue } : {}),
  });
  try {
    return { ...(await requestJson(`/api/dict/types?${query}`)), mock: false };
  } catch (error) {
    if (!error.network) throw error;
    return filterTypes(params);
  }
}

export async function createDictType(values) {
  try {
    return { data: await requestJson("/api/dict/types", { method: "POST", body: JSON.stringify(values) }), mock: false };
  } catch (error) {
    if (!error.network) throw error;
    if (mockTypes.some((item) => item.dictTypeValue === values.dictTypeValue)) {
      throw new Error(`字典类型值已存在：${values.dictTypeValue}`);
    }
    const next = {
      dictTypeId: ++mockTypeId,
      dictTypeName: values.dictTypeName,
      dictTypeValue: values.dictTypeValue,
      remark: values.remark || "",
      dictTypeState: "U",
      lastModify: new Date().toISOString(),
      itemCount: 0,
    };
    mockTypes = [next, ...mockTypes];
    mockItems[next.dictTypeId] = [];
    return { data: next, mock: true };
  }
}

export async function updateDictType(typeId, values) {
  try {
    return { data: await requestJson(`/api/dict/types/${typeId}`, { method: "PUT", body: JSON.stringify(values) }), mock: false };
  } catch (error) {
    if (!error.network) throw error;
    const type = getMockType(typeId);
    if (!type) throw new Error("字典类型不存在");
    if (mockTypes.some((item) => item.dictTypeId !== type.dictTypeId && item.dictTypeValue === values.dictTypeValue)) {
      throw new Error(`字典类型值已存在：${values.dictTypeValue}`);
    }
    Object.assign(type, values, { lastModify: new Date().toISOString() });
    return { data: type, mock: true };
  }
}

export async function deleteDictType(typeId) {
  try {
    return { data: await requestJson(`/api/dict/types/${typeId}`, { method: "DELETE" }), mock: false };
  } catch (error) {
    if (!error.network) throw error;
    mockTypes = mockTypes.filter((item) => String(item.dictTypeId) !== String(typeId));
    delete mockItems[typeId];
    return { data: { id: typeId, success: true }, mock: true };
  }
}

export async function listDictItems(typeId, keyword) {
  const query = keyword ? `?keyword=${encodeURIComponent(keyword)}` : "";
  try {
    return { data: await requestJson(`/api/dict/types/${typeId}/items${query}`), mock: false };
  } catch (error) {
    if (!error.network) throw error;
    const normalized = (keyword || "").trim().toLowerCase();
    const data = (mockItems[typeId] || []).filter((item) =>
      !normalized || [item.itemCode, item.itemName, item.enName, item.itemValue]
        .some((value) => String(value || "").toLowerCase().includes(normalized))
    );
    return { data, mock: true };
  }
}

export async function createDictItem(typeId, values) {
  try {
    return { data: await requestJson(`/api/dict/types/${typeId}/items`, { method: "POST", body: JSON.stringify(values) }), mock: false };
  } catch (error) {
    if (!error.network) throw error;
    if ((mockItems[typeId] || []).some((item) => item.itemValue === values.itemValue)) {
      throw new Error(`同一字典类型下字典值已存在：${values.itemValue}`);
    }
    const item = {
      itemId: ++mockItemId,
      dictTypeId: Number(typeId),
      ...values,
      itemState: values.itemState || "U",
      lastModify: new Date().toISOString(),
    };
    mockItems[typeId] = [item, ...(mockItems[typeId] || [])];
    const type = getMockType(typeId);
    if (type) type.itemCount = mockItems[typeId].length;
    return { data: item, mock: true };
  }
}

export async function updateDictItem(itemId, values) {
  try {
    return { data: await requestJson(`/api/dict/items/${itemId}`, { method: "PUT", body: JSON.stringify(values) }), mock: false };
  } catch (error) {
    if (!error.network) throw error;
    const current = Object.values(mockItems).flat().find((item) => String(item.itemId) === String(itemId));
    if (current && (mockItems[current.dictTypeId] || []).some((item) => item.itemId !== current.itemId && item.itemValue === values.itemValue)) {
      throw new Error(`同一字典类型下字典值已存在：${values.itemValue}`);
    }
    for (const items of Object.values(mockItems)) {
      const item = items.find((row) => String(row.itemId) === String(itemId));
      if (item) {
        Object.assign(item, values, { lastModify: new Date().toISOString() });
        return { data: item, mock: true };
      }
    }
    throw new Error("字典条目不存在");
  }
}

export async function deleteDictItem(itemId) {
  try {
    return { data: await requestJson(`/api/dict/items/${itemId}`, { method: "DELETE" }), mock: false };
  } catch (error) {
    if (!error.network) throw error;
    for (const [typeId, items] of Object.entries(mockItems)) {
      const next = items.filter((item) => String(item.itemId) !== String(itemId));
      if (next.length !== items.length) {
        mockItems[typeId] = next;
        const type = getMockType(typeId);
        if (type) type.itemCount = next.length;
        break;
      }
    }
    return { data: { id: itemId, success: true }, mock: true };
  }
}
