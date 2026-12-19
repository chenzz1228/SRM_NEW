package com.haosen.srm.system.vo;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class PermissionSaveResultVo {
    private Long roleId;
    private int resourceCount;
    private int buttonCount;
}
