package com.haosen.srm.system.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

/** 组织机构新增和编辑请求。 */
@Data
public class OrgRequest {

    @NotBlank(message = "组织编码不能为空")
    private String orgCode;

    @NotBlank(message = "组织名称不能为空")
    private String orgName;

    private String shortName;
    private Long orgParentId;
    private Long orgLevel;
    private String orgCity;
    private Long leaderPerson;
    private String costCenter;
    private String state;
    private String remark;
}
