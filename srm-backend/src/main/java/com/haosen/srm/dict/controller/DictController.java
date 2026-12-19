package com.haosen.srm.dict.controller;

import com.haosen.srm.common.PageResult;
import com.haosen.srm.dict.dto.DictItemRequest;
import com.haosen.srm.dict.dto.DictItemDto;
import com.haosen.srm.dict.dto.DictTypeRequest;
import com.haosen.srm.dict.query.DictTypeQuery;
import com.haosen.srm.dict.service.DictService;
import com.haosen.srm.dict.vo.CacheClearVo;
import com.haosen.srm.dict.vo.DictDeleteVo;
import com.haosen.srm.dict.vo.DictItemVo;
import com.haosen.srm.dict.vo.DictTypeVo;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.Arrays;
import java.util.List;
import java.util.Map;

/**
 * 公共字典接口（供全站所有模块复用）
 */
@Tag(name = "公共基础 - 数据字典", description = "统一查询 sp_dict / sp_dict_type 并带服务端缓存")
@RestController
@RequestMapping("/api/dict")
@RequiredArgsConstructor
public class DictController {

    private final DictService dictService;

    @Operation(summary = "分页查询字典类型")
    @GetMapping("/types")
    public PageResult<DictTypeVo> listTypes(@ModelAttribute DictTypeQuery query) {
        return dictService.listTypes(query);
    }

    @Operation(summary = "新增字典类型")
    @PostMapping("/types")
    @ResponseStatus(HttpStatus.CREATED)
    public DictTypeVo createType(@Valid @RequestBody DictTypeRequest request) {
        return dictService.createType(request);
    }

    @Operation(summary = "编辑字典类型")
    @PutMapping("/types/{typeId}")
    public DictTypeVo updateType(
        @PathVariable Long typeId,
        @Valid @RequestBody DictTypeRequest request
    ) {
        return dictService.updateType(typeId, request);
    }

    @Operation(summary = "逻辑删除字典类型及其有效条目")
    @DeleteMapping("/types/{typeId}")
    public DictDeleteVo deleteType(@PathVariable Long typeId) {
        return dictService.deleteType(typeId);
    }

    @Operation(summary = "查询字典类型下的条目")
    @GetMapping("/types/{typeId}/items")
    public List<DictItemVo> listItems(
        @PathVariable Long typeId,
        @RequestParam(required = false) String keyword
    ) {
        return dictService.listItems(typeId, keyword);
    }

    @Operation(summary = "新增字典条目")
    @PostMapping("/types/{typeId}/items")
    @ResponseStatus(HttpStatus.CREATED)
    public DictItemVo createItem(
        @PathVariable Long typeId,
        @Valid @RequestBody DictItemRequest request
    ) {
        return dictService.createItem(typeId, request);
    }

    @Operation(summary = "编辑字典条目")
    @PutMapping("/items/{itemId}")
    public DictItemVo updateItem(
        @PathVariable Long itemId,
        @Valid @RequestBody DictItemRequest request
    ) {
        return dictService.updateItem(itemId, request);
    }

    @Operation(summary = "逻辑删除字典条目")
    @DeleteMapping("/items/{itemId}")
    public DictDeleteVo deleteItem(@PathVariable Long itemId) {
        return dictService.deleteItem(itemId);
    }

    @Operation(summary = "批量查询多个字典类型（逗号分隔，如 types=supplier_genre,gmp_dept）")
    @GetMapping("/batch")
    public Map<String, List<DictItemDto>> batch(@RequestParam String types) {
        List<String> list = Arrays.stream(types.split(","))
            .map(String::trim)
            .filter(StringUtils::hasText)
            .toList();
        return dictService.getBatch(list);
    }

    @Operation(summary = "查询单个字典类型")
    @GetMapping("/{type}")
    public List<DictItemDto> byType(@PathVariable String type) {
        return dictService.getByType(type);
    }

    @Operation(summary = "清理服务端字典缓存（不传 type 则清空全部）")
    @DeleteMapping("/cache")
    public CacheClearVo clearCache(@RequestParam(required = false) String type) {
        if (StringUtils.hasText(type)) {
            dictService.evict(type);
            return new CacheClearVo(type);
        }
        dictService.evictAll();
        return new CacheClearVo("ALL");
    }
}
