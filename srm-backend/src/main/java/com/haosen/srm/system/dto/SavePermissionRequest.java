package com.haosen.srm.system.dto;

import lombok.Data;

import java.util.List;

@Data
public class SavePermissionRequest {
    private Integer menuType;
    private List<Long> resources;
    private List<ButtonSaveItem> buttons;
}
