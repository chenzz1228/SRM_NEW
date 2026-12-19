package com.haosen.srm.dict.controller;

import com.haosen.srm.dict.dto.DictItemDto;
import com.haosen.srm.dict.service.DictService;
import com.haosen.srm.dict.vo.CacheClearVo;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.*;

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
