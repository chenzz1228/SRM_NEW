package com.haosen.srm.system.vo;

import lombok.Data;

import java.util.ArrayList;
import java.util.List;

@Data
public class PermissionTreeNodeVo {
    private Long id;
    private Long parentId;
    private String name;
    private String reskey;
    private List<ButtonItemVo> buttons = new ArrayList<>();
    private List<PermissionTreeNodeVo> children = new ArrayList<>();
}
