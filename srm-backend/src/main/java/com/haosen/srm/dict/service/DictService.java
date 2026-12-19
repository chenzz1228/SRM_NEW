package com.haosen.srm.dict.service;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.haosen.srm.common.BusinessException;
import com.haosen.srm.common.PageResult;
import com.haosen.srm.dict.dto.DictItemRequest;
import com.haosen.srm.dict.dto.DictItemDto;
import com.haosen.srm.dict.dto.DictTypeRequest;
import com.haosen.srm.dict.entity.SpDict;
import com.haosen.srm.dict.entity.SpDictType;
import com.haosen.srm.dict.mapper.DictMapper;
import com.haosen.srm.dict.query.DictTypeQuery;
import com.haosen.srm.dict.vo.DictDeleteVo;
import com.haosen.srm.dict.vo.DictItemVo;
import com.haosen.srm.dict.vo.DictItemRowVo;
import com.haosen.srm.dict.vo.DictTypeVo;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.transaction.annotation.Transactional;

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

    public PageResult<DictTypeVo> listTypes(DictTypeQuery query) {
        int currentPage = Math.max(query.getPage(), 1);
        int size = Math.min(Math.max(query.getPageSize(), 1), 100);
        Page<DictTypeVo> page = new Page<>(currentPage, size);
        var result = dictMapper.selectTypePage(
            page,
            trimToNull(query.getDictTypeName()),
            trimToNull(query.getDictTypeValue())
        );
        if (result.getTotal() == 0) {
            return new PageResult<>(List.of(), 0, currentPage, size);
        }
        return new PageResult<>(result.getRecords(), result.getTotal(), currentPage, size);
    }

    public DictTypeVo getType(Long typeId) {
        return toTypeVo(requireActiveType(typeId));
    }

    public List<DictItemVo> listItems(Long typeId, String keyword) {
        requireActiveType(typeId);
        return dictMapper.selectItemsByTypeId(typeId, trimToNull(keyword));
    }

    @Transactional(rollbackFor = Exception.class)
    public DictTypeVo createType(DictTypeRequest request) {
        String name = request.getDictTypeName().trim();
        String value = request.getDictTypeValue().trim();
        ensureTypeValueUnique(value, null);

        SpDictType type = new SpDictType();
        type.setDictTypeName(name);
        type.setDictTypeValue(value);
        type.setRemark(trimToNull(request.getRemark()));
        dictMapper.insertDictType(type);
        return getType(type.getDictTypeId());
    }

    @Transactional(rollbackFor = Exception.class)
    public DictTypeVo updateType(Long typeId, DictTypeRequest request) {
        SpDictType existing = requireActiveType(typeId);
        String oldValue = existing.getDictTypeValue();
        String name = request.getDictTypeName().trim();
        String value = request.getDictTypeValue().trim();
        ensureTypeValueUnique(value, typeId);

        existing.setDictTypeName(name);
        existing.setDictTypeValue(value);
        existing.setRemark(trimToNull(request.getRemark()));
        if (dictMapper.updateDictType(existing) == 0) {
            throw BusinessException.notFound("字典类型不存在: " + typeId);
        }
        evict(oldValue);
        evict(value);
        return getType(typeId);
    }

    @Transactional(rollbackFor = Exception.class)
    public DictDeleteVo deleteType(Long typeId) {
        SpDictType type = requireActiveType(typeId);
        dictMapper.logicalDeleteItemsByTypeId(typeId);
        if (dictMapper.logicalDeleteDictType(typeId) == 0) {
            throw BusinessException.notFound("字典类型不存在: " + typeId);
        }
        evict(type.getDictTypeValue());
        return new DictDeleteVo(typeId, true);
    }

    @Transactional(rollbackFor = Exception.class)
    public DictItemVo createItem(Long typeId, DictItemRequest request) {
        SpDictType type = requireActiveType(typeId);
        String itemName = request.getItemName().trim();
        String itemValue = request.getItemValue().trim();
        ensureItemValueUnique(typeId, itemValue, null);

        SpDict item = new SpDict();
        item.setDictTypeId(typeId);
        item.setItemCode(trimToNull(request.getItemCode()));
        item.setItemName(itemName);
        item.setEnName(trimToNull(request.getEnName()));
        item.setItemValue(itemValue);
        item.setItemDescription(trimToNull(request.getItemDescription()));
        item.setRemark(trimToNull(request.getRemark()));
        dictMapper.insertDictItem(item);
        evict(type.getDictTypeValue());
        return dictMapper.selectItemsByTypeId(typeId, null).stream()
            .filter(row -> Objects.equals(row.getItemId(), item.getItemId()))
            .findFirst()
            .orElseThrow(() -> BusinessException.notFound("字典条目创建失败"));
    }

    @Transactional(rollbackFor = Exception.class)
    public DictItemVo updateItem(Long itemId, DictItemRequest request) {
        SpDict existing = requireActiveItem(itemId);
        SpDictType type = requireActiveType(existing.getDictTypeId());
        String itemName = request.getItemName().trim();
        String itemValue = request.getItemValue().trim();
        String itemState = StringUtils.hasText(request.getItemState())
            ? request.getItemState().trim() : "U";
        if (!"D".equalsIgnoreCase(itemState)) {
            ensureItemValueUnique(existing.getDictTypeId(), itemValue, itemId);
        }

        existing.setItemCode(trimToNull(request.getItemCode()));
        existing.setItemName(itemName);
        existing.setEnName(trimToNull(request.getEnName()));
        existing.setItemValue(itemValue);
        existing.setItemDescription(trimToNull(request.getItemDescription()));
        existing.setRemark(trimToNull(request.getRemark()));
        existing.setItemState(itemState);
        if (dictMapper.updateDictItem(existing) == 0) {
            throw BusinessException.notFound("字典条目不存在: " + itemId);
        }
        evict(type.getDictTypeValue());
        return dictMapper.selectItemsByTypeId(existing.getDictTypeId(), null).stream()
            .filter(row -> Objects.equals(row.getItemId(), itemId))
            .findFirst()
            .orElse(existingItemVo(existing));
    }

    @Transactional(rollbackFor = Exception.class)
    public DictDeleteVo deleteItem(Long itemId) {
        SpDict item = requireActiveItem(itemId);
        SpDictType type = requireActiveType(item.getDictTypeId());
        if (dictMapper.logicalDeleteDictItem(itemId) == 0) {
            throw BusinessException.notFound("字典条目不存在: " + itemId);
        }
        evict(type.getDictTypeValue());
        return new DictDeleteVo(itemId, true);
    }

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

    private SpDictType requireActiveType(Long typeId) {
        SpDictType type = dictMapper.selectTypeById(typeId);
        if (type == null || "D".equalsIgnoreCase(type.getDictTypeState())) {
            throw BusinessException.notFound("字典类型不存在: " + typeId);
        }
        return type;
    }

    private SpDict requireActiveItem(Long itemId) {
        SpDict item = dictMapper.selectItemById(itemId);
        if (item == null || "D".equalsIgnoreCase(item.getItemState())) {
            throw BusinessException.notFound("字典条目不存在: " + itemId);
        }
        return item;
    }

    private void ensureTypeValueUnique(String value, Long excludeId) {
        if (dictMapper.countActiveTypeValue(value, excludeId) > 0) {
            throw BusinessException.badRequest("字典类型值已存在: " + value);
        }
    }

    private void ensureItemValueUnique(Long typeId, String value, Long excludeId) {
        if (dictMapper.countActiveItemValue(typeId, value, excludeId) > 0) {
            throw BusinessException.badRequest("同一字典类型下字典值已存在: " + value);
        }
    }

    private DictTypeVo toTypeVo(SpDictType type) {
        DictTypeVo result = new DictTypeVo();
        result.setDictTypeId(type.getDictTypeId());
        result.setDictTypeName(type.getDictTypeName());
        result.setDictTypeValue(type.getDictTypeValue());
        result.setRemark(type.getRemark());
        result.setDictTypeState(type.getDictTypeState());
        result.setLastModify(type.getLastModify());
        result.setModifyDate(type.getModifyDate());
        result.setItemCount(dictMapper.countActiveItemsByTypeId(type.getDictTypeId()));
        return result;
    }

    private DictItemVo existingItemVo(SpDict item) {
        DictItemVo result = new DictItemVo();
        result.setItemId(item.getItemId());
        result.setDictTypeId(item.getDictTypeId());
        result.setItemCode(item.getItemCode());
        result.setItemName(item.getItemName());
        result.setEnName(item.getEnName());
        result.setItemValue(item.getItemValue());
        result.setItemDescription(item.getItemDescription());
        result.setRemark(item.getRemark());
        result.setItemState(item.getItemState());
        result.setLastModify(item.getLastModify());
        result.setModifyDate(item.getModifyDate());
        return result;
    }

    private String trimToNull(String value) {
        return StringUtils.hasText(value) ? value.trim() : null;
    }
}
