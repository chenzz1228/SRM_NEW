package com.haosen.srm.system.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class RoleCreateRequest {
    @NotBlank(message = "角色名称不能为空")
    private String name;
    @NotBlank(message = "角色编码不能为空")
    private String rolekey;
    private Integer enterpriseId;
    private String state;
    private String description;
    private Long isvalid;
    private String remark;
    private Integer type;
    private Integer supplierShow;
    private String supplierGenre;
    private String orgCode;
    private String orgCodeGmp;
    private String marketing;
}
