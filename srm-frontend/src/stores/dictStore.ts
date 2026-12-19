export interface DictOption {
  value: string;
  label: string;
  code?: string;
}

const SESSION_KEY = "srm_dict_store_v1";

/** 后端未启动时的兜底字典（同步自 SRM 测试库 sp_dict） */
const FALLBACK_DICTS: Record<string, DictOption[]> = {
  supplier_genre: [
    { value: "0", label: "GMP供应商" },
    { value: "1", label: "非GMP供应商" },
    { value: "2", label: "酒店供应商" },
    { value: "3", label: "广告设计搭建供应商" },
    { value: "4", label: "会务服务供应商" },
    { value: "5", label: "GSP供应商" },
    { value: "6", label: "个人" },
    { value: "7", label: "境外" },
  ],
  gmp_dept: [
    { value: "1", label: "豪森药业原料事业部" },
    { value: "2", label: "豪森药业制剂事业部" },
    { value: "3", label: "豪森药业研发事业部" },
    { value: "4", label: "恒邦药业生产事业部" },
    { value: "5", label: "恒邦药业研发事业部" },
  ],
  fgmp_dept: [
    { value: "1", label: "部门负责人（兼职）" },
    { value: "2", label: "豪森药业招标办" },
    { value: "3", label: "会务&合规" },
    { value: "4", label: "对外合作部" },
    { value: "5", label: "办公室" },
    { value: "6", label: "内控内审中心" },
    { value: "7", label: "人力资源战略发展中心" },
    { value: "8", label: "财务发展中心" },
    { value: "9", label: "证券事务与法务部" },
    { value: "10", label: "政策事务中心" },
    { value: "11", label: "信息管理中心" },
    { value: "12", label: "行政部" },
    { value: "13", label: "品牌管理部" },
  ],
  marketing: [
    { value: "1", label: "业务管理部" },
    { value: "2", label: "会务中心" },
  ],
};

type Listener = () => void;

/**
 * 全局前端数据字典仓库：
 * 1. 内存 Map + sessionStorage 双层缓存（刷新页面仍命中，关闭标签页自动过期）
 * 2. 按需批量加载：仅对仓库中缺失的 dictType 合并发起 1 次 /api/dict/batch 请求
 * 3. 并发请求去重：同一时刻多组件请求同一字典复用同一个 Promise
 */
class DictStore {
  private memoryCache = new Map<string, DictOption[]>();
  private inFlight = new Map<string, Promise<void>>();
  private listeners = new Set<Listener>();
  private mockFlag = false;
  private version = 0;

  constructor() {
    this.hydrateFromSession();
  }

  private hydrateFromSession() {
    try {
      const raw = sessionStorage.getItem(SESSION_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as Record<string, DictOption[]>;
      Object.entries(parsed).forEach(([k, v]) => {
        if (Array.isArray(v)) {
          this.memoryCache.set(k, v);
        }
      });
    } catch {
      // ignore storage errors
    }
  }

  private persistToSession() {
    try {
      const obj: Record<string, DictOption[]> = {};
      this.memoryCache.forEach((v, k) => {
        obj[k] = v;
      });
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(obj));
    } catch {
      // ignore storage errors
    }
  }

  private notify() {
    this.version += 1;
    this.listeners.forEach((fn) => fn());
  }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  getVersion(): number {
    return this.version;
  }

  isUsingMock(): boolean {
    return this.mockFlag;
  }

  has(type: string): boolean {
    return this.memoryCache.has(type);
  }

  get(type: string): DictOption[] {
    return this.memoryCache.get(type) ?? [];
  }

  /** 按需批量加载缺失字典（支持并发去重） */
  async ensureLoaded(types: string[]): Promise<void> {
    const unique = Array.from(
      new Set(types.map((t) => t.trim()).filter(Boolean))
    );
    const missing = unique.filter(
      (t) => !this.memoryCache.has(t) && !this.inFlight.has(t)
    );
    const pendingPromises = unique
      .map((t) => this.inFlight.get(t))
      .filter((p): p is Promise<void> => Boolean(p));

    if (missing.length > 0) {
      const batchPromise = this.fetchBatch(missing).finally(() => {
        missing.forEach((t) => this.inFlight.delete(t));
      });
      missing.forEach((t) => this.inFlight.set(t, batchPromise));
      pendingPromises.push(batchPromise);
    }

    if (pendingPromises.length > 0) {
      await Promise.all(pendingPromises);
    }
  }

  private async fetchBatch(types: string[]): Promise<void> {
    try {
      const token = localStorage.getItem("srm_token");
      const query = encodeURIComponent(types.join(","));
      const res = await fetch(`/api/dict/batch?types=${query}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = (await res.json()) as Record<string, DictOption[]>;
      types.forEach((t) => {
        const items = json[t];
        this.memoryCache.set(
          t,
          items && items.length > 0 ? items : FALLBACK_DICTS[t] ?? []
        );
      });
      this.mockFlag = false;
      this.persistToSession();
      this.notify();
    } catch {
      this.mockFlag = true;
      types.forEach((t) => {
        this.memoryCache.set(t, FALLBACK_DICTS[t] ?? []);
      });
      this.notify();
    }
  }

  /** 清理前端缓存并尝试通知后端清理服务端缓存 */
  async clearCache(type?: string): Promise<void> {
    if (type) {
      this.memoryCache.delete(type);
    } else {
      this.memoryCache.clear();
    }
    this.persistToSession();
    this.notify();

    try {
      const token = localStorage.getItem("srm_token");
      const url = type
        ? `/api/dict/cache?type=${encodeURIComponent(type)}`
        : "/api/dict/cache";
      await fetch(url, {
        method: "DELETE",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
    } catch {
      // 后端未启动时忽略
    }
  }
}

export const dictStore = new DictStore();
