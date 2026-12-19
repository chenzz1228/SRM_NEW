package com.haosen.srm.system.vo;

import lombok.AllArgsConstructor;
import lombok.Data;

/** 组织机构删除结果。 */
@Data
@AllArgsConstructor
public class OrgDeleteVo {
    private Long orgId;
    private boolean success;
}
