package com.haosen.srm.system.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.haosen.srm.common.BusinessException;
import com.haosen.srm.common.PageResult;
import com.haosen.srm.system.dto.ButtonSaveItem;
import com.haosen.srm.system.dto.RoleCreateRequest;
import com.haosen.srm.system.dto.RoleUpdateRequest;
import com.haosen.srm.system.dto.SavePermissionRequest;
import com.haosen.srm.system.dto.SupplierPermRequest;
import com.haosen.srm.system.entity.SpRole;
import com.haosen.srm.system.mapper.SpRoleMapper;
import com.haosen.srm.system.vo.ButtonItemVo;
import com.haosen.srm.system.vo.DeleteResultVo;
import com.haosen.srm.system.vo.PermissionResourceVo;
import com.haosen.srm.system.vo.PermissionSaveResultVo;
import com.haosen.srm.system.vo.PermissionTreeNodeVo;
import com.haosen.srm.system.vo.RolePermissionVo;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class RoleService {

    private static final Set<String> BUILTIN_ROLE_KEYS = Set.of(
        "purchaser", "supplier", "admin", "bid_expert"
    );

    private final SpRoleMapper roleMapper;

    public PageResult<SpRole> list(int page, int pageSize, String name, String rolekey, String description) {
        int currentPage = Math.max(page, 1);
        int size = Math.min(Math.max(pageSize, 1), 100);
        LambdaQueryWrapper<SpRole> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(SpRole::getIsvalid, 0L);
        if (StringUtils.hasText(name)) wrapper.like(SpRole::getName, name.trim());
        if (StringUtils.hasText(rolekey)) wrapper.like(SpRole::getRolekey, rolekey.trim());
        if (StringUtils.hasText(description)) wrapper.like(SpRole::getDescription, description.trim());
        wrapper.orderByAsc(SpRole::getId);

        Page<SpRole> result = roleMapper.selectPage(new Page<>(currentPage, size), wrapper);
        return new PageResult<>(result.getRecords(), result.getTotal(), currentPage, size);
    }

    public SpRole getOne(Long id) {
        SpRole role = roleMapper.selectById(id);
        if (role == null) throw BusinessException.notFound("角色不存在: " + id);
        return role;
    }

    @Transactional(rollbackFor = Exception.class)
    public SpRole create(RoleCreateRequest request) {
        String name = request.getName().trim();
        String rolekey = request.getRolekey().trim();
        Long duplicate = roleMapper.selectCount(new LambdaQueryWrapper<SpRole>()
            .eq(SpRole::getIsvalid, 0L)
            .and(wrapper -> wrapper.eq(SpRole::getName, name).or().eq(SpRole::getRolekey, rolekey)));
        if (duplicate != null && duplicate > 0) {
            throw BusinessException.badRequest("角色名称或角色编码重复");
        }

        SpRole role = new SpRole();
        role.setName(name);
        role.setRolekey(rolekey);
        role.setEnterpriseId(request.getEnterpriseId() == null ? 1 : request.getEnterpriseId());
        role.setIsvalid(request.getIsvalid() == null ? 0L : request.getIsvalid());
        role.setType(request.getType() == null ? 0 : request.getType());
        role.setSupplierShow(request.getSupplierShow() == null ? 0 : request.getSupplierShow());
        role.setState(request.getState() == null ? "0" : request.getState());
        role.setDescription(request.getDescription());
        role.setRemark(request.getRemark());
        role.setSupplierGenre(request.getSupplierGenre());
        role.setOrgCode(request.getOrgCode());
        role.setOrgCodeGmp(request.getOrgCodeGmp());
        role.setMarketing(request.getMarketing());
        roleMapper.insert(role);
        return role;
    }

    @Transactional(rollbackFor = Exception.class)
    public SpRole update(Long id, RoleUpdateRequest request) {
        getOne(id);
        roleMapper.updateRoleBasic(id, request == null ? null : request.getDescription(),
            request == null ? null : request.getRemark());
        return getOne(id);
    }

    @Transactional(rollbackFor = Exception.class)
    public SpRole updateSupplierPerm(Long id, SupplierPermRequest request) {
        getOne(id);
        roleMapper.updateSupplierPermission(id, request == null ? null : request.getSupplierGenre(),
            request == null ? null : request.getOrgCodeGmp(), request == null ? null : request.getOrgCode(),
            request == null ? null : request.getMarketing());
        return getOne(id);
    }

    public RolePermissionVo getPermissions(Long id, int menuType) {
        getOne(id);
        List<PermissionResourceVo> resources = roleMapper.selectResources(menuType);
        Map<Long, List<ButtonItemVo>> buttonMap = new HashMap<>();
        if (menuType == 1) {
            for (ButtonItemVo button : roleMapper.selectButtons()) {
                if (button.getResourceId() != null) {
                    buttonMap.computeIfAbsent(button.getResourceId(), key -> new ArrayList<>()).add(button);
                }
            }
        }

        Map<Long, PermissionTreeNodeVo> nodeMap = new LinkedHashMap<>();
        for (PermissionResourceVo resource : resources) {
            if (resource.getId() == null) continue;
            PermissionTreeNodeVo node = new PermissionTreeNodeVo();
            node.setId(resource.getId());
            node.setParentId(resource.getParentId() == null ? 0L : resource.getParentId());
            node.setName(resource.getName());
            node.setReskey(resource.getReskey());
            node.setButtons(buttonMap.getOrDefault(resource.getId(), List.of()));
            nodeMap.put(resource.getId(), node);
        }

        List<PermissionTreeNodeVo> roots = new ArrayList<>();
        for (PermissionTreeNodeVo node : nodeMap.values()) {
            PermissionTreeNodeVo parent = nodeMap.get(node.getParentId());
            if (parent != null) parent.getChildren().add(node);
            else if (node.getParentId() == 0L) roots.add(node);
        }

        RolePermissionVo result = new RolePermissionVo();
        result.setRoleId(id);
        result.setMenuType(menuType);
        result.setTree(roots);
        result.setSelectedResources(roleMapper.selectSelectedResources(id));
        result.setSelectedButtons(roleMapper.selectSelectedButtons(id));
        return result;
    }

    @Transactional(rollbackFor = Exception.class)
    public PermissionSaveResultVo savePermissions(Long id, SavePermissionRequest request) {
        getOne(id);
        int menuType = request == null || request.getMenuType() == null ? 1 : request.getMenuType();
        List<Long> resources = request == null || request.getResources() == null
            ? List.of() : request.getResources().stream().filter(value -> value != null).toList();
        List<ButtonSaveItem> buttons = request == null || request.getButtons() == null
            ? List.of() : request.getButtons().stream()
                .filter(button -> button != null && button.getId() != null && button.getResourceId() != null)
                .toList();

        roleMapper.deleteRoleResourcesByMenuType(id, menuType);
        if (menuType == 1) roleMapper.deleteRoleButtons(id);
        if (!resources.isEmpty()) roleMapper.batchInsertRoleResources(id, resources);
        if (menuType == 1 && !buttons.isEmpty()) roleMapper.batchInsertRoleButtons(id, buttons);
        return new PermissionSaveResultVo(id, resources.size(), menuType == 1 ? buttons.size() : 0);
    }

    @Transactional(rollbackFor = Exception.class)
    public DeleteResultVo delete(Long id) {
        SpRole existing = getOne(id);
        if (existing.getRolekey() != null && BUILTIN_ROLE_KEYS.contains(existing.getRolekey().toLowerCase())) {
            throw BusinessException.badRequest("内置角色不能删除");
        }
        roleMapper.deleteRoleButtons(id);
        roleMapper.deleteRoleResourceLinks(id);
        roleMapper.deleteById(id);
        return new DeleteResultVo(id, true);
    }
}
