package com.haosen.srm.system.controller;

import com.haosen.srm.common.PageResult;
import com.haosen.srm.system.query.SystemLogQuery;
import com.haosen.srm.system.service.SystemLogService;
import com.haosen.srm.system.vo.SystemLogVo;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "系统管理 - 日志管理")
@RestController
@RequestMapping("/api/logs")
@RequiredArgsConstructor
public class SystemLogController {

    private final SystemLogService service;

    @Operation(summary = "分页查询日志")
    @GetMapping("/{type}")
    public PageResult<SystemLogVo> list(
        @PathVariable String type,
        @ModelAttribute SystemLogQuery query
    ) {
        return service.list(type, query);
    }

    @Operation(summary = "查询日志详情")
    @GetMapping("/{type}/{id}")
    public SystemLogVo detail(@PathVariable String type, @PathVariable long id) {
        return service.detail(type, id);
    }
}
