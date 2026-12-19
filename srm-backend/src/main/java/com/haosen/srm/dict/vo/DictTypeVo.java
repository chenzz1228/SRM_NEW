package com.haosen.srm.dict.vo;

import lombok.Data;

import java.time.LocalDateTime;

/** 字典类型管理列表返回对象。 */
@Data
public class DictTypeVo {

    private Long dictTypeId;
    private String dictTypeName;
    private String dictTypeValue;
    private String remark;
    private String dictTypeState;
    private LocalDateTime lastModify;
    private LocalDateTime modifyDate;
    private long itemCount;
}
