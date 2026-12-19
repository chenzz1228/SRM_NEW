package com.haosen.srm.dict.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableField;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDateTime;

/** 对应 SRM 字典条目表 sp_dict。 */
@Data
@TableName("sp_dict")
public class SpDict {

    @TableId(value = "item_id", type = IdType.AUTO)
    private Long itemId;

    @TableField("dict_type_id")
    private Long dictTypeId;

    @TableField("item_code")
    private String itemCode;

    @TableField("item_name")
    private String itemName;

    @TableField("en_name")
    private String enName;

    @TableField("item_value")
    private String itemValue;

    @TableField("item_description")
    private String itemDescription;

    private String remark;

    @TableField("item_state")
    private String itemState;

    @TableField("last_modify")
    private LocalDateTime lastModify;

    @TableField("modify_date")
    private LocalDateTime modifyDate;
}
