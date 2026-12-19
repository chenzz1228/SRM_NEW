import { useCallback, useEffect, useMemo, useState } from "react";
import { dictStore } from "../stores/dictStore";

/**
 * 批量获取数据字典 Hook（自动复用全局 dictStore 缓存，零重复请求）
 *
 * 用法示例：
 * const { dicts, loading, getLabel, getLabels } = useDicts(["supplier_genre", "gmp_dept"]);
 */
export function useDicts(types) {
  const typesKey = types.join(",");
  const normalizedTypes = useMemo(
    () =>
      Array.from(new Set(typesKey.split(",").map((s) => s.trim()).filter(Boolean))),
    [typesKey]
  );

  const [, setTick] = useState(() => dictStore.getVersion());
  const [loading, setLoading] = useState(() =>
    normalizedTypes.some((t) => !dictStore.has(t))
  );

  useEffect(() => {
    const unsubscribe = dictStore.subscribe(() => {
      setTick(dictStore.getVersion());
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    let cancelled = false;
    const needFetch = normalizedTypes.some((t) => !dictStore.has(t));
    if (!needFetch) {
      setLoading(false);
      return;
    }

    setLoading(true);
    dictStore.ensureLoaded(normalizedTypes).finally(() => {
      if (!cancelled) {
        setLoading(false);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [normalizedTypes]);

  const dicts = useMemo(() => {
    const map = {};
    normalizedTypes.forEach((t) => {
      map[t] = dictStore.get(t);
    });
    return map;
  }, [normalizedTypes, loading, dictStore.getVersion()]);

  /** 将单个字典值翻译为中文名称 */
  const getLabel = useCallback(
    (type, value) => {
      if (value === undefined || value === null || value === "") return "";
      const str = String(value);
      const found = dictStore.get(type).find((item) => item.value === str);
      return found ? found.label : str;
    },
    [dictStore.getVersion()]
  );

  /** 将逗号分隔的多选字典值翻译为中文名称数组 */
  const getLabels = useCallback(
    (type, commaValues) => {
      if (!commaValues) return [];
      return commaValues
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
        .map((v) => getLabel(type, v));
    },
    [getLabel]
  );

  return {
    dicts,
    loading,
    isMock: dictStore.isUsingMock(),
    getLabel,
    getLabels,
  };
}

/** 获取单个数据字典快捷 Hook */
export function useDict(type) {
  const { dicts, loading, isMock, getLabel, getLabels } = useDicts([type]);
  return {
    options: dicts[type] ?? [],
    loading,
    isMock,
    getLabel: (value) => getLabel(type, value),
    getLabels: (commaValues) => getLabels(type, commaValues),
  };
}
