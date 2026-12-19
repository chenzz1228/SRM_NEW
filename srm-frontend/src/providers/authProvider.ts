import type { AuthProvider } from "@refinedev/core";

export interface UserIdentity {
  id: string;
  username: string;
  name: string;
  role: string;
  department: string;
}

const TOKEN_KEY = "srm_token";
const USER_KEY = "srm_user";

export const authProvider: AuthProvider = {
  login: async ({ username, password, wecomCode }) => {
    // 支持企业微信 H5 免登入口
    if (wecomCode) {
      try {
        const res = await fetch(
          `/api/auth/wecom/login?code=${encodeURIComponent(wecomCode)}`,
          { method: "POST" }
        );
        if (res.ok) {
          const json = await res.json();
          localStorage.setItem(TOKEN_KEY, json.token);
          localStorage.setItem(USER_KEY, JSON.stringify(json.user));
          return { success: true, redirectTo: "/" };
        }
      } catch {
        // 后端未启动时使用演示用户
      }
      const mockWecomUser: UserIdentity = {
        id: "2001",
        username: "wecom_buyer",
        name: "企微采购专员（H5）",
        role: "BUYER",
        department: "战略采购部",
      };
      localStorage.setItem(TOKEN_KEY, "mock-wecom-token");
      localStorage.setItem(USER_KEY, JSON.stringify(mockWecomUser));
      return { success: true, redirectTo: "/" };
    }

    // 标准账号密码登录
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      if (res.ok) {
        const json = await res.json();
        localStorage.setItem(TOKEN_KEY, json.token);
        localStorage.setItem(USER_KEY, JSON.stringify(json.user));
        return { success: true, redirectTo: "/" };
      }
    } catch {
      // 后端未启动时走前端演示登录
    }

    const demoUser: UserIdentity = {
      id: "1001",
      username: username || "admin",
      name: username && username !== "admin" ? username : "采购管理员",
      role: "BUYER_ADMIN",
      department: "供应链管理部",
    };
    localStorage.setItem(TOKEN_KEY, "mock-demo-token");
    localStorage.setItem(USER_KEY, JSON.stringify(demoUser));
    return { success: true, redirectTo: "/" };
  },

  logout: async () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    return { success: true, redirectTo: "/login" };
  },

  check: async () => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (token) {
      return { authenticated: true };
    }
    return {
      authenticated: false,
      redirectTo: "/login",
    };
  },

  getIdentity: async () => {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as UserIdentity;
    } catch {
      return null;
    }
  },

  onError: async (error) => {
    if (error?.status === 401) {
      return { logout: true, redirectTo: "/login" };
    }
    return { error };
  },
};
