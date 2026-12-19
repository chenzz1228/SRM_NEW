package com.haosen.srm.system.vo;

import lombok.Data;

import java.util.List;

@Data
public class RolePermissionVo {
    private Long roleId;
    private int menuType;
    private List<PermissionTreeNodeVo> tree;
    private List<Long> selectedResources;
    private List<Long> selectedButtons;
}
