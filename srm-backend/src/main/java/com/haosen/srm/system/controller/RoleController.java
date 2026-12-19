package com.haosen.srm.system.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.haosen.srm.common.PageResult;
import com.haosen.srm.system.entity.SpRole;
import com.haosen.srm.system.mapper.SpRoleMapper;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.*;

/**
 * 角色管理 REST 控制器（直连 SRM 数据库 sp_role / sp_resources / sp_buttom / sp_role_res / sp_role_res_button）
 */
@Tag(name = "系统管理 - 角色管理", description = "对应原 SRM /role/list 与 /role/supplier/permission")
@RestController
@RequestMapping("/api/roles")
@RequiredArgsConstructor
public class RoleController {

    /** 与老系统 list.js 保持一致：内置角色禁止删除 */
    private static final Set<String> BUILTIN_ROLE_KEYS = Set.of(
        "purchaser", "supplier", "admin", "bid_expert"
    );

    private final SpRoleMapper spRoleMapper;
    private final JdbcTemplate jdbcTemplate;

    public record SupplierPermRequest(
        String supplierGenre,
        String orgCodeGmp,
        String orgCode,
        String marketing
    ) {}

    public record ButtonItem(Long id, Long resourceId, String name, String code) {}

    public record PermissionTreeNode(
        Long id,
        Long parentId,
        String name,
        String reskey,
        List<ButtonItem> buttons,
        List<PermissionTreeNode> children
    ) {}

    public record RolePermissionView(
        Long roleId,
        int menuType,
        List<PermissionTreeNode> tree,
        List<Long> selectedResources,
        List<Long> selectedButtons
    ) {}

    public record ButtonSaveItem(Long id, Long resourceId) {}

    public record SavePermissionRequest(
        Integer menuType,
        List<Long> resources,
        List<ButtonSaveItem> buttons
    ) {}

    @Operation(summary = "分页查询角色列表（对齐老系统 isvalid = 0）")
    @GetMapping
    public PageResult<SpRole> list(
        @RequestParam(defaultValue = "1") int page,
        @RequestParam(defaultValue = "10") int pageSize,
        @RequestParam(required = false) String name,
        @RequestParam(required = false) String rolekey,
        @RequestParam(required = false) String description
    ) {
        LambdaQueryWrapper<SpRole> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(SpRole::getIsvalid, 0L);
        if (StringUtils.hasText(name)) {
            wrapper.like(SpRole::getName, name.trim());
        }
        if (StringUtils.hasText(rolekey)) {
            wrapper.like(SpRole::getRolekey, rolekey.trim());
        }
        if (StringUtils.hasText(description)) {
            wrapper.like(SpRole::getDescription, description.trim());
        }
        wrapper.orderByAsc(SpRole::getId);

        Page<SpRole> result = spRoleMapper.selectPage(new Page<>(page, pageSize), wrapper);
        return new PageResult<>(result.getRecords(), result.getTotal(), page, pageSize);
    }

    @Operation(summary = "查询单个角色详情")
    @GetMapping("/{id}")
    public SpRole getOne(@PathVariable Long id) {
        SpRole role = spRoleMapper.selectById(id);
        if (role == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "角色不存在: " + id);
        }
        return role;
    }

    @Operation(summary = "新增角色（含角色名/编码唯一性校验，对齐老系统 addEntity）")
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Transactional(rollbackFor = Exception.class)
    public SpRole create(@RequestBody SpRole body) {
        if (!StringUtils.hasText(body.getName()) || !StringUtils.hasText(body.getRolekey())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "角色名称和角色编码不能为空");
        }
        String name = body.getName().trim();
        String rolekey = body.getRolekey().trim();

        Long dupCount = spRoleMapper.selectCount(new LambdaQueryWrapper<SpRole>()
            .eq(SpRole::getIsvalid, 0L)
            .and(w -> w.eq(SpRole::getName, name).or().eq(SpRole::getRolekey, rolekey)));
        if (dupCount != null && dupCount > 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "角色名称或角色编码重复");
        }

        body.setName(name);
        body.setRolekey(rolekey);
        if (body.getEnterpriseId() == null) body.setEnterpriseId(1);
        if (body.getIsvalid() == null) body.setIsvalid(0L);
        if (body.getType() == null) body.setType(0);
        if (body.getSupplierShow() == null) body.setSupplierShow(0);
        if (body.getState() == null) body.setState("0");
        spRoleMapper.insert(body);
        return body;
    }

    @Operation(summary = "编辑角色（仅更新描述与备注，保护名称/编码及供应商权限不被误覆盖）")
    @PutMapping("/{id}")
    @Transactional(rollbackFor = Exception.class)
    public SpRole update(@PathVariable Long id, @RequestBody SpRole body) {
        SpRole existing = spRoleMapper.selectById(id);
        if (existing == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "角色不存在: " + id);
        }
        jdbcTemplate.update(
            "UPDATE sp_role SET description = ?, remark = ? WHERE id = ?",
            body.getDescription(), body.getRemark(), id
        );
        return spRoleMapper.selectById(id);
    }

    @Operation(summary = "修改查看供应商权限（迁移自 /role/edit/supplier）")
    @PutMapping("/{id}/supplier-perm")
    public SpRole updateSupplierPerm(@PathVariable Long id, @RequestBody SupplierPermRequest req) {
        SpRole existing = spRoleMapper.selectById(id);
        if (existing == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "角色不存在: " + id);
        }
        jdbcTemplate.update(
            "UPDATE sp_role SET supplier_genre = ?, org_code_gmp = ?, org_code = ?, marketing = ? WHERE id = ?",
            req.supplierGenre(), req.orgCodeGmp(), req.orgCode(), req.marketing(), id
        );
        return spRoleMapper.selectById(id);
    }

    @Operation(summary = "获取角色菜单与操作按钮权限树（迁移自 /role/supplier/permission）")
    @GetMapping("/{id}/permissions")
    public RolePermissionView getPermissions(
        @PathVariable Long id,
        @RequestParam(defaultValue = "1") int menuType
    ) {
        // 1. 查询菜单资源
        List<Map<String, Object>> resRows = jdbcTemplate.queryForList(
            "SELECT id, parentid, name, reskey FROM sp_resources WHERE ishide = 0 AND menu_type = ? ORDER BY level1, sequencing, id",
            menuType
        );

        // 2. 查询所有操作按钮（按 resource_id 分组）
        Map<Long, List<ButtonItem>> buttonMap = new HashMap<>();
        if (menuType == 1) {
            List<Map<String, Object>> btnRows = jdbcTemplate.queryForList(
                "SELECT id, resource_id, name, buttom FROM sp_buttom ORDER BY resource_id, id"
            );
            for (Map<String, Object> r : btnRows) {
                Long resId = toLong(r.get("resource_id"));
                if (resId == null) continue;
                buttonMap.computeIfAbsent(resId, k -> new ArrayList<>()).add(
                    new ButtonItem(
                        toLong(r.get("id")),
                        resId,
                        String.valueOf(r.getOrDefault("name", "")),
                        String.valueOf(r.getOrDefault("buttom", ""))
                    )
                );
            }
        }

        // 3. 组装树形结构
        Map<Long, PermissionTreeNode> nodeMap = new LinkedHashMap<>();
        for (Map<String, Object> r : resRows) {
            Long resId = toLong(r.get("id"));
            Long parentId = toLong(r.get("parentid"));
            nodeMap.put(resId, new PermissionTreeNode(
                resId,
                parentId == null ? 0L : parentId,
                String.valueOf(r.getOrDefault("name", "")),
                String.valueOf(r.getOrDefault("reskey", "")),
                buttonMap.getOrDefault(resId, List.of()),
                new ArrayList<>()
            ));
        }

        List<PermissionTreeNode> roots = new ArrayList<>();
        for (PermissionTreeNode node : nodeMap.values()) {
            PermissionTreeNode parent = nodeMap.get(node.parentId());
            if (parent != null) {
                parent.children().add(node);
            } else if (node.parentId() == 0L) {
                roots.add(node);
            }
        }

        // 4. 查询角色已勾选的菜单与按钮
        List<Long> selectedResources = jdbcTemplate.queryForList(
            "SELECT resid FROM sp_role_res WHERE roleid = ?",
            Long.class,
            id
        );
        List<Long> selectedButtons = jdbcTemplate.queryForList(
            "SELECT button_id FROM sp_role_res_button WHERE role_id = ?",
            Long.class,
            id
        );

        return new RolePermissionView(id, menuType, roots, selectedResources, selectedButtons);
    }

    @Operation(summary = "保存角色菜单与操作按钮权限（迁移自 /role/supplier/rest/permission/save）")
    @PutMapping("/{id}/permissions")
    @Transactional(rollbackFor = Exception.class)
    public Map<String, Object> savePermissions(
        @PathVariable Long id,
        @RequestBody SavePermissionRequest req
    ) {
        int menuType = req.menuType() == null ? 1 : req.menuType();
        List<Long> resources = req.resources() == null ? List.of() : req.resources();
        List<ButtonSaveItem> buttons = req.buttons() == null ? List.of() : req.buttons();

        // 仅清理当前 menuType 对应的旧菜单授权，避免误删另一端权限
        jdbcTemplate.update(
            "DELETE FROM sp_role_res WHERE roleid = ? AND resid IN (SELECT id FROM sp_resources WHERE menu_type = ?)",
            id, menuType
        );
        if (menuType == 1) {
            jdbcTemplate.update("DELETE FROM sp_role_res_button WHERE role_id = ?", id);
        }

        for (Long resId : resources) {
            jdbcTemplate.update(
                "INSERT INTO sp_role_res (roleid, resid) VALUES (?, ?)",
                id, resId
            );
        }

        if (menuType == 1) {
            for (ButtonSaveItem btn : buttons) {
                jdbcTemplate.update(
                    "INSERT INTO sp_role_res_button (role_id, res_id, button_id) VALUES (?, ?, ?)",
                    id, btn.resourceId(), btn.id()
                );
            }
        }

        return Map.of(
            "roleId", id,
            "resourceCount", resources.size(),
            "buttonCount", buttons.size()
        );
    }

    @Operation(summary = "删除角色（内置角色禁止删除，同时清理关联菜单与按钮授权）")
    @DeleteMapping("/{id}")
    @Transactional(rollbackFor = Exception.class)
    public Map<String, Object> delete(@PathVariable Long id) {
        SpRole existing = spRoleMapper.selectById(id);
        if (existing != null && existing.getRolekey() != null
            && BUILTIN_ROLE_KEYS.contains(existing.getRolekey().toLowerCase())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "内置角色不能删除");
        }
        jdbcTemplate.update("DELETE FROM sp_role_res_button WHERE role_id = ?", id);
        jdbcTemplate.update("DELETE FROM sp_role_res WHERE roleid = ?", id);
        spRoleMapper.deleteById(id);
        return Map.of("id", id, "deleted", true);
    }

    private Long toLong(Object val) {
        if (val == null) return null;
        if (val instanceof Number n) return n.longValue();
        return Long.parseLong(val.toString());
    }
}
