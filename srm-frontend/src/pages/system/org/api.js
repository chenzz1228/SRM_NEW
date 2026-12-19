const TOKEN_KEY = "srm_token";

let mockNextId = 9000;
let mockRows = [
  { orgId: 1, orgCode: "HS", orgName: "豪森集团", shortName: "豪森集团", orgParentId: 0, parentCode: "", orgLevel: 1, orgCity: "A", leaderPerson: null, costCenter: "", state: "1", remark: "演示根组织", enterpriseId: 1 },
  { orgId: 2, orgCode: "HS-HQ", orgName: "豪森总部", shortName: "总部", orgParentId: 1, parentCode: "HS", orgLevel: 2, orgCity: "B", leaderPerson: null, costCenter: "CC1000", state: "1", remark: "", enterpriseId: 1 },
  { orgId: 3, orgCode: "HS-IT", orgName: "信息管理中心", shortName: "信息中心", orgParentId: 2, parentCode: "HS-HQ", orgLevel: 3, orgCity: "H", leaderPerson: null, costCenter: "CC1100", state: "1", remark: "", enterpriseId: 1 },
  { orgId: 4, orgCode: "HS-PROD", orgName: "豪森药业生产公司", shortName: "生产公司", orgParentId: 1, parentCode: "HS", orgLevel: 2, orgCity: "C", leaderPerson: null, costCenter: "CC2000", state: "1", remark: "", enterpriseId: 1 },
];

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

function buildTree(rows) {
  const map = new Map();
  rows.forEach((row) => map.set(row.orgId, { ...row, children: [] }));
  const roots = [];
  map.forEach((node) => {
    const parent = node.orgParentId && map.get(node.orgParentId);
    if (parent) parent.children.push(node);
    else roots.push(node);
  });
  const sort = (nodes) => {
    nodes.sort((a, b) => a.orgId - b.orgId);
    nodes.forEach((node) => sort(node.children));
  };
  sort(roots);
  return roots;
}

function flatten(nodes, result = []) {
  nodes.forEach((node) => {
    result.push(node);
    flatten(node.children || [], result);
  });
  return result;
}

function mockTree(params) {
  const keyword = (params.keyword || "").trim().toLowerCase();
  const rows = mockRows.filter((row) =>
    (!keyword || row.orgCode.toLowerCase().includes(keyword) || row.orgName.toLowerCase().includes(keyword)) &&
    (!params.orgCity || row.orgCity === params.orgCity) &&
    (!params.state || row.state === params.state)
  );
  const included = new Map(rows.map((row) => [row.orgId, row]));
  rows.forEach((row) => {
    let parentId = row.orgParentId;
    while (parentId) {
      const parent = mockRows.find((item) => item.orgId === parentId);
      if (!parent) break;
      included.set(parent.orgId, parent);
      parentId = parent.orgParentId;
    }
  });
  return { data: buildTree(Array.from(included.values())), mock: true };
}

export async function getOrgTree(params) {
  const query = new URLSearchParams();
  if (params.keyword) query.set("keyword", params.keyword);
  if (params.orgCity) query.set("orgCity", params.orgCity);
  if (params.state) query.set("state", params.state);
  try {
    return { data: await requestJson(`/api/orgs/tree?${query.toString()}`), mock: false };
  } catch (error) {
    if (!error.network) throw error;
    return mockTree(params);
  }
}

export async function createOrg(values) {
  try {
    return { data: await requestJson("/api/orgs", { method: "POST", body: JSON.stringify(values) }), mock: false };
  } catch (error) {
    if (!error.network) throw error;
    const parent = mockRows.find((row) => row.orgId === values.orgParentId);
    const next = {
      ...values,
      orgId: ++mockNextId,
      parentCode: parent?.orgCode || "",
      orgLevel: values.orgLevel || (parent ? parent.orgLevel + 1 : 1),
      state: values.state || "1",
      enterpriseId: 1,
    };
    mockRows.push(next);
    return { data: next, mock: true };
  }
}

export async function updateOrg(orgId, values) {
  try {
    return { data: await requestJson(`/api/orgs/${orgId}`, { method: "PUT", body: JSON.stringify(values) }), mock: false };
  } catch (error) {
    if (!error.network) throw error;
    const row = mockRows.find((item) => item.orgId === orgId);
    if (!row) throw new Error("组织机构不存在");
    const parent = mockRows.find((item) => item.orgId === values.orgParentId);
    Object.assign(row, values, { parentCode: parent?.orgCode || "" });
    return { data: row, mock: true };
  }
}

export async function deleteOrg(orgId) {
  try {
    return { data: await requestJson(`/api/orgs/${orgId}`, { method: "DELETE" }), mock: false };
  } catch (error) {
    if (!error.network) throw error;
    if (mockRows.some((row) => row.orgParentId === orgId && row.state === "1")) {
      throw new Error("存在下级组织，无法删除");
    }
    const row = mockRows.find((item) => item.orgId === orgId);
    if (row) row.state = "0";
    return { data: { orgId, success: true }, mock: true };
  }
}

export function flattenOrgTree(nodes) {
  const result = [];
  const walk = (items, level) => items.forEach((item) => {
    result.push({ ...item, level });
    walk(item.children || [], level + 1);
  });
  walk(nodes, 0);
  return result;
}

export function collectOrgIds(nodes, result = []) {
  nodes.forEach((node) => {
    result.push(node.orgId);
    collectOrgIds(node.children || [], result);
  });
  return result;
}

export function flattenOrgRows(nodes) {
  return flatten(nodes);
}
