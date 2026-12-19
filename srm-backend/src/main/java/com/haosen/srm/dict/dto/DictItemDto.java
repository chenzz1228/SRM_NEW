package com.haosen.srm.dict.dto;

/**
 * 通用字典项 DTO（映射 sp_dict）
 */
public record DictItemDto(
    String value,
    String label,
    String code
) {}
