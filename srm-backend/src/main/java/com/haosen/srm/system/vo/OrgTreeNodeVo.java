package com.haosen.srm.system.vo;

import lombok.Data;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

/** 组织机构 TreeGrid 节点。 */
@Data
public class OrgTreeNodeVo {

    private Long orgId;
    private String orgCode;
    private String orgName;
    private String shortName;
    private Long orgParentId;
    private String parentCode;
    private Long orgLevel;
    private String orgCity;
    private Long leaderPerson;
    private String leaderName;
    private String costCenter;
    private String state;
    private String remark;
    private Integer enterpriseId;
    private LocalDateTime createDate;
    private LocalDateTime modifyDate;
    private LocalDateTime lastModify;
    private List<OrgTreeNodeVo> children = new ArrayList<>();
}
