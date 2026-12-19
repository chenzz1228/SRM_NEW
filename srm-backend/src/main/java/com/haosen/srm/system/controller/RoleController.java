package com.haosen.srm.system.controller;

import com.haosen.srm.common.PageResult;
import com.haosen.srm.system.dto.RoleCreateRequest;
import com.haosen.srm.system.dto.RoleUpdateRequest;
import com.haosen.srm.system.dto.SavePermissionRequest;
import com.haosen.srm.system.dto.SupplierPermRequest;
import com.haosen.srm.system.entity.SpRole;
import com.haosen.srm.system.service.RoleService;
import com.haosen.srm.system.vo.DeleteResultVo;
import com.haosen.srm.system.vo.PermissionSaveResultVo;
import com.haosen.srm.system.vo.RolePermissionVo;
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

@Tag(name = "系统管理 - 角色管理", description = "对应原 SRM /role/list 与 /role/supplier/permission")
@RestController
@RequestMapping("/api/roles")
@RequiredArgsConstructor
public class RoleController {

    private final RoleService roleService;

    @Operation(summary = "分页查询角色列表（对齐老系统 isvalid = 0）")
    @GetMapping
    public PageResult<SpRole> list(
        @RequestParam(defaultValue = "1") int page,
        @RequestParam(defaultValue = "10") int pageSize,
        @RequestParam(required = false) String name,
        @RequestParam(required = false) String rolekey,
        @RequestParam(required = false) String description
    ) {
        return roleService.list(page, pageSize, name, rolekey, description);
    }

    @Operation(summary = "查询单个角色详情")
    @GetMapping("/{id}")
    public SpRole getOne(@PathVariable Long id) {
        return roleService.getOne(id);
    }

    @Operation(summary = "新增角色（含角色名/编码唯一性校验，对齐老系统 addEntity）")
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public SpRole create(@Valid @RequestBody RoleCreateRequest request) {
        return roleService.create(request);
    }

    @Operation(summary = "编辑角色（仅更新描述与备注，保护名称/编码及供应商权限不被误覆盖）")
    @PutMapping("/{id}")
    public SpRole update(@PathVariable Long id, @Valid @RequestBody RoleUpdateRequest request) {
        return roleService.update(id, request);
    }

    @Operation(summary = "修改查看供应商权限（迁移自 /role/edit/supplier）")
    @PutMapping("/{id}/supplier-perm")
    public SpRole updateSupplierPerm(@PathVariable Long id, @Valid @RequestBody SupplierPermRequest request) {
        return roleService.updateSupplierPerm(id, request);
    }

    @Operation(summary = "获取角色菜单与操作按钮权限树（迁移自 /role/supplier/permission）")
    @GetMapping("/{id}/permissions")
    public RolePermissionVo getPermissions(
        @PathVariable Long id,
        @RequestParam(defaultValue = "1") int menuType
    ) {
        return roleService.getPermissions(id, menuType);
    }

    @Operation(summary = "保存角色菜单与操作按钮权限（迁移自 /role/supplier/rest/permission/save）")
    @PutMapping("/{id}/permissions")
    public PermissionSaveResultVo savePermissions(
        @PathVariable Long id,
        @Valid @RequestBody SavePermissionRequest request
    ) {
        return roleService.savePermissions(id, request);
    }

    @Operation(summary = "删除角色（内置角色禁止删除，同时清理关联菜单与按钮授权）")
    @DeleteMapping("/{id}")
    public DeleteResultVo delete(@PathVariable Long id) {
        return roleService.delete(id);
    }
}
