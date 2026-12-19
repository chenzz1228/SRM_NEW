package com.haosen.srm.system.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableField;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDateTime;

/** 对应老 SRM 组织机构表 sp_org。 */
@Data
@TableName("sp_org")
public class SpOrg {

    @TableId(value = "org_id", type = IdType.AUTO)
    private Long orgId;

    @TableField("org_code")
    private String orgCode;

    @TableField("org_name")
    private String orgName;

    @TableField("short_name")
    private String shortName;

    @TableField("org_parent_id")
    private Long orgParentId;

    @TableField("parent_code")
    private String parentCode;

    @TableField("org_level")
    private Long orgLevel;

    @TableField("org_city")
    private String orgCity;

    @TableField("leader_person")
    private Long leaderPerson;

    @TableField("cost_center")
    private String costCenter;

    private String state;
    private String remark;

    @TableField("enterprise_id")
    private Integer enterpriseId;

    @TableField("create_date")
    private LocalDateTime createDate;

    @TableField("modify_date")
    private LocalDateTime modifyDate;

    @TableField("last_modify")
    private LocalDateTime lastModify;
}
