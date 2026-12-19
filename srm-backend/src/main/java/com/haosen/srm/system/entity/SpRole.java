package com.haosen.srm.system.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableField;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

/**
 * 对应 SRM 测试库真实角色表 sp_role（与老系统 RoleController 完全一致）
 */
@Data
@TableName("sp_role")
public class SpRole {

    @TableId(type = IdType.AUTO)
    private Long id;

    @TableField("enterprise_id")
    private Integer enterpriseId;

    private String state;

    /** 角色名称 */
    private String name;

    /** 角色编码 */
    private String rolekey;

    /** 角色描述 */
    private String description;

    /** 是否有效：0-启用，1-停用 */
    private Long isvalid;

    /** 备注 */
    private String remark;

    /** 角色类型：0-内部角色，1-供应商角色 */
    private Integer type;

    /** 供应商可见：0-否，1-是 */
    @TableField("supplier_show")
    private Integer supplierShow;

    /** 供应商类别（逗号分隔字典值，dic: supplier_genre） */
    @TableField("supplier_genre")
    private String supplierGenre;

    /** 非GMP部门（逗号分隔字典值，dic: fgmp_dept） */
    @TableField("org_code")
    private String orgCode;

    /** GMP部门（逗号分隔字典值，dic: gmp_dept） */
    @TableField("org_code_gmp")
    private String orgCodeGmp;

    /** 营销中心（逗号分隔字典值，dic: marketing） */
    private String marketing;
}
