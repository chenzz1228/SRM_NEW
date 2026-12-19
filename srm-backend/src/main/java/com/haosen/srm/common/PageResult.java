package com.haosen.srm.common;

import java.util.List;

/**
 * 统一分页返回结构，直接与前端 Refine DataProvider 对接。
 */
public record PageResult<T>(
    List<T> data,
    long total,
    int page,
    int pageSize
) {}
