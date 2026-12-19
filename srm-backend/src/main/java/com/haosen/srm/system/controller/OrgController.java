package com.haosen.srm.system.controller;

import com.haosen.srm.system.dto.OrgRequest;
import com.haosen.srm.system.service.OrgService;
import com.haosen.srm.system.vo.OrgDeleteVo;
import com.haosen.srm.system.vo.OrgTreeNodeVo;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@Tag(name = "系统管理 - 组织机构", description = "对应老 SRM /organization/listUI TreeGrid")
@RestController
@RequestMapping("/api/orgs")
@RequiredArgsConstructor
public class OrgController {

    private final OrgService orgService;

    @Operation(summary = "查询组织机构树")
    @GetMapping("/tree")
    public List<OrgTreeNodeVo> tree(
        @RequestParam(required = false) String keyword,
        @RequestParam(required = false) String orgCity,
        @RequestParam(required = false) String state
    ) {
        return orgService.tree(keyword, orgCity, state);
    }

    @Operation(summary = "新增组织机构")
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public OrgTreeNodeVo create(@Valid @RequestBody OrgRequest request) {
        return orgService.create(request);
    }

    @Operation(summary = "修改组织机构")
    @PutMapping("/{orgId}")
    public OrgTreeNodeVo update(
        @PathVariable Long orgId,
        @Valid @RequestBody OrgRequest request
    ) {
        return orgService.update(orgId, request);
    }

    @Operation(summary = "停用组织机构")
    @DeleteMapping("/{orgId}")
    public OrgDeleteVo delete(@PathVariable Long orgId) {
        return orgService.delete(orgId);
    }
}
