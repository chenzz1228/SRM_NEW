package com.haosen.srm.dict.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableField;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDateTime;

/** 对应 SRM 字典类型表 sp_dict_type。 */
@Data
@TableName("sp_dict_type")
public class SpDictType {

    @TableId(value = "dict_type_id", type = IdType.AUTO)
    private Long dictTypeId;

    @TableField("dict_type_name")
    private String dictTypeName;

    @TableField("dict_type_value")
    private String dictTypeValue;

    private String remark;

    @TableField("dict_type_state")
    private String dictTypeState;

    @TableField("last_modify")
    private LocalDateTime lastModify;

    @TableField("modify_date")
    private LocalDateTime modifyDate;
}
