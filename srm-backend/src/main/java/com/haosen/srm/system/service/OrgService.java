package com.haosen.srm.system.service;

import com.haosen.srm.common.BusinessException;
import com.haosen.srm.system.dto.OrgRequest;
import com.haosen.srm.system.entity.SpOrg;
import com.haosen.srm.system.mapper.OrgMapper;
import com.haosen.srm.system.vo.OrgDeleteVo;
import com.haosen.srm.system.vo.OrgTreeNodeVo;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class OrgService {

    private final OrgMapper orgMapper;

    public List<OrgTreeNodeVo> tree(String keyword, String orgCity, String state) {
        List<OrgTreeNodeVo> all = orgMapper.selectOrgList(null, null, null);
        if (!StringUtils.hasText(keyword) && !StringUtils.hasText(orgCity) && !StringUtils.hasText(state)) {
            return buildTree(all, Set.copyOf(all.stream().map(OrgTreeNodeVo::getOrgId).toList()));
        }

        String normalizedKeyword = keyword == null ? "" : keyword.trim().toLowerCase();
        Set<Long> included = new HashSet<>();
        Map<Long, OrgTreeNodeVo> byId = new HashMap<>();
        for (OrgTreeNodeVo node : all) byId.put(node.getOrgId(), node);

        for (OrgTreeNodeVo node : all) {
            boolean keywordMatch = normalizedKeyword.isEmpty()
                || contains(node.getOrgCode(), normalizedKeyword)
                || contains(node.getOrgName(), normalizedKeyword);
            boolean cityMatch = !StringUtils.hasText(orgCity) || orgCity.equalsIgnoreCase(node.getOrgCity());
            boolean stateMatch = !StringUtils.hasText(state) || state.equals(node.getState());
            if (!keywordMatch || !cityMatch || !stateMatch) continue;

            Long currentId = node.getOrgId();
            while (currentId != null && currentId != 0L && included.add(currentId)) {
                OrgTreeNodeVo current = byId.get(currentId);
                currentId = current == null ? null : current.getOrgParentId();
            }
        }
        return buildTree(all, included);
    }

    @Transactional(rollbackFor = Exception.class)
    public OrgTreeNodeVo create(OrgRequest request) {
        String code = request.getOrgCode().trim();
        ensureCodeUnique(code, null);
        SpOrg parent = normalizeParent(request.getOrgParentId());

        SpOrg org = new SpOrg();
        applyRequest(org, request, parent);
        org.setOrgCode(code);
        org.setState(defaultState(request.getState()));
        org.setEnterpriseId(1);
        orgMapper.insertOrg(org);
        return findNode(org.getOrgId());
    }

    @Transactional(rollbackFor = Exception.class)
    public OrgTreeNodeVo update(Long orgId, OrgRequest request) {
        SpOrg existing = requireOrg(orgId);
        String code = request.getOrgCode().trim();
        ensureCodeUnique(code, orgId);
        SpOrg parent = normalizeParent(request.getOrgParentId());
        ensureNoCycle(orgId, parent == null ? null : parent.getOrgId());

        applyRequest(existing, request, parent);
        existing.setOrgCode(code);
        existing.setState(defaultState(request.getState(), existing.getState()));
        if (orgMapper.updateOrg(existing) == 0) {
            throw BusinessException.notFound("组织机构不存在: " + orgId);
        }
        return findNode(orgId);
    }

    @Transactional(rollbackFor = Exception.class)
    public OrgDeleteVo delete(Long orgId) {
        requireOrg(orgId);
        if (orgMapper.countChildren(orgId) > 0) {
            throw BusinessException.badRequest("存在下级组织，无法删除");
        }
        if (orgMapper.disableOrg(orgId) == 0) {
            throw BusinessException.notFound("组织机构不存在: " + orgId);
        }
        return new OrgDeleteVo(orgId, true);
    }

    private OrgTreeNodeVo findNode(Long orgId) {
        List<OrgTreeNodeVo> tree = tree(null, null, null);
        OrgTreeNodeVo found = findNode(tree, orgId);
        if (found == null) {
            throw BusinessException.notFound("组织机构不存在: " + orgId);
        }
        return found;
    }

    private OrgTreeNodeVo findNode(List<OrgTreeNodeVo> nodes, Long orgId) {
        if (nodes == null) return null;
        for (OrgTreeNodeVo node : nodes) {
            if (orgId.equals(node.getOrgId())) return node;
            OrgTreeNodeVo found = findNode(node.getChildren(), orgId);
            if (found != null) return found;
        }
        return null;
    }

    private List<OrgTreeNodeVo> buildTree(List<OrgTreeNodeVo> source, Set<Long> included) {
        Map<Long, OrgTreeNodeVo> nodes = new HashMap<>();
        for (OrgTreeNodeVo original : source) {
            if (!included.contains(original.getOrgId())) continue;
            original.setChildren(new ArrayList<>());
            nodes.put(original.getOrgId(), original);
        }

        List<OrgTreeNodeVo> roots = new ArrayList<>();
        for (OrgTreeNodeVo node : nodes.values()) {
            Long parentId = node.getOrgParentId();
            OrgTreeNodeVo parent = parentId == null || parentId == 0L ? null : nodes.get(parentId);
            if (parent == null) roots.add(node);
            else parent.getChildren().add(node);
        }
        roots.sort((a, b) -> Long.compare(a.getOrgId(), b.getOrgId()));
        sortChildren(roots);
        return roots;
    }

    private void sortChildren(List<OrgTreeNodeVo> nodes) {
        for (OrgTreeNodeVo node : nodes) {
            if (node.getChildren() == null || node.getChildren().isEmpty()) {
                node.setChildren(null);
                continue;
            }
            node.getChildren().sort((a, b) -> Long.compare(a.getOrgId(), b.getOrgId()));
            sortChildren(node.getChildren());
        }
    }

    private void applyRequest(SpOrg target, OrgRequest request, SpOrg parent) {
        target.setOrgName(request.getOrgName().trim());
        target.setShortName(trimToNull(request.getShortName()));
        target.setOrgParentId(parent == null ? null : parent.getOrgId());
        target.setParentCode(parent == null ? null : parent.getOrgCode());
        target.setOrgLevel(request.getOrgLevel() == null
            ? parent == null || parent.getOrgLevel() == null ? 1L : parent.getOrgLevel() + 1
            : request.getOrgLevel());
        target.setOrgCity(trimToNull(request.getOrgCity()));
        target.setLeaderPerson(request.getLeaderPerson());
        target.setCostCenter(trimToNull(request.getCostCenter()));
        target.setRemark(trimToNull(request.getRemark()));
    }

    private SpOrg normalizeParent(Long parentId) {
        if (parentId == null || parentId == 0L) return null;
        SpOrg parent = requireOrg(parentId);
        return parent;
    }

    private void ensureNoCycle(Long orgId, Long parentId) {
        Long currentId = parentId;
        Map<Long, Long> parents = new HashMap<>();
        for (OrgTreeNodeVo node : orgMapper.selectOrgList(null, null, null)) {
            parents.put(node.getOrgId(), node.getOrgParentId());
        }
        while (currentId != null && currentId != 0L) {
            if (orgId.equals(currentId)) {
                throw BusinessException.badRequest("上级组织不能设置为自身或下级组织");
            }
            currentId = parents.get(currentId);
        }
    }

    private SpOrg requireOrg(Long orgId) {
        SpOrg org = orgMapper.selectOrgById(orgId);
        if (org == null) throw BusinessException.notFound("组织机构不存在: " + orgId);
        return org;
    }

    private void ensureCodeUnique(String code, Long excludeId) {
        if (orgMapper.countOrgCode(code, excludeId) > 0) {
            throw BusinessException.badRequest("组织编码已存在: " + code);
        }
    }

    private String defaultState(String state) {
        return defaultState(state, "1");
    }

    private String defaultState(String state, String fallback) {
        return StringUtils.hasText(state) ? state.trim() : fallback;
    }

    private String trimToNull(String value) {
        return StringUtils.hasText(value) ? value.trim() : null;
    }

    private boolean contains(String value, String keyword) {
        return value != null && value.toLowerCase().contains(keyword);
    }
}
