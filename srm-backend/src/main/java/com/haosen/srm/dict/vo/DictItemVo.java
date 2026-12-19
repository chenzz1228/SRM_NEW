package com.haosen.srm.dict.vo;

import lombok.Data;

import java.time.LocalDateTime;

/** 字典条目管理列表返回对象。 */
@Data
public class DictItemVo {

    private Long itemId;
    private Long dictTypeId;
    private String itemCode;
    private String itemName;
    private String enName;
    private String itemValue;
    private String itemDescription;
    private String remark;
    private String itemState;
    private LocalDateTime lastModify;
    private LocalDateTime modifyDate;
}
