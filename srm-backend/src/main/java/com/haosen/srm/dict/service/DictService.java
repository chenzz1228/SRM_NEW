package com.haosen.srm.dict.service;

import com.haosen.srm.dict.dto.DictItemDto;
import com.haosen.srm.dict.mapper.DictMapper;
import com.haosen.srm.dict.vo.DictItemRowVo;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

/**
 * 全局字典服务：直连 SRM sp_dict + sp_dict_type 表，并内置服务端内存缓存
 * （读多写极少，大幅降低数据库查询压力；后期可平滑切换至 Redis）。
 */
@Service
@RequiredArgsConstructor
public class DictService {

    private final DictMapper dictMapper;

    /** 服务端内存缓存：dict_type_value -> 字典项列表 */
    private final Map<String, List<DictItemDto>> cache = new ConcurrentHashMap<>();

    /**
     * 查询单个字典类型
     */
    public List<DictItemDto> getByType(String type) {
        if (!StringUtils.hasText(type)) {
            return List.of();
        }
        String key = type.trim();
        return getBatch(List.of(key)).getOrDefault(key, List.of());
    }

    /**
     * 批量查询多个字典类型：
     * 优先命中缓存，仅对未命中的 types 合并执行 1 次 SQL 查询。
     */
    public Map<String, List<DictItemDto>> getBatch(Collection<String> types) {
        if (types == null || types.isEmpty()) {
            return Map.of();
        }

        List<String> normalized = types.stream()
            .filter(StringUtils::hasText)
            .map(String::trim)
            .distinct()
            .toList();

        List<String> missing = normalized.stream()
            .filter(t -> !cache.containsKey(t))
            .toList();

        if (!missing.isEmpty()) {
            loadFromDb(missing);
        }

        Map<String, List<DictItemDto>> result = new LinkedHashMap<>();
        for (String t : normalized) {
            result.put(t, cache.getOrDefault(t, List.of()));
        }
        return result;
    }

    /**
     * 清理指定字典缓存（字典管理修改后调用）
     */
    public void evict(String type) {
        if (StringUtils.hasText(type)) {
            cache.remove(type.trim());
        }
    }

    /**
     * 清空全部字典缓存
     */
    public void evictAll() {
        cache.clear();
    }

    private void loadFromDb(List<String> types) {
        List<DictItemRowVo> rows = dictMapper.selectItemsByTypes(types);

        Map<String, List<DictItemDto>> grouped = new HashMap<>();
        for (String t : types) {
            grouped.put(t, new ArrayList<>());
        }

        for (DictItemRowVo r : rows) {
            String dtype = r.getDtype();
            String val = r.getItemValue() == null ? "" : r.getItemValue();
            String label = r.getItemName() == null ? "" : r.getItemName();
            String code = r.getItemCode() == null ? "" : r.getItemCode();
            grouped.computeIfAbsent(dtype, k -> new ArrayList<>())
                .add(new DictItemDto(val, label, code));
        }

        grouped.forEach((k, v) -> cache.put(k, List.copyOf(v)));
    }
}
