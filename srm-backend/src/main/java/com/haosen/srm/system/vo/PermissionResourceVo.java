package com.haosen.srm.system.vo;

import lombok.Data;

@Data
public class PermissionResourceVo {
    private Long id;
    private Long parentId;
    private String name;
    private String reskey;
}
