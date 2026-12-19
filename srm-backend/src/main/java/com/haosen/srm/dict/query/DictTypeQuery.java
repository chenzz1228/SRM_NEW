package com.haosen.srm.dict.query;

import lombok.Data;

/** 字典类型分页查询条件。 */
@Data
public class DictTypeQuery {

    private int page = 1;
    private int pageSize = 10;
    private String dictTypeName;
    private String dictTypeValue;
}
