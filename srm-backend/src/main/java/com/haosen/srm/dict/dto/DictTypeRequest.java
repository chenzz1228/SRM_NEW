package com.haosen.srm.dict.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

/** 字典类型新增和编辑请求。 */
@Data
public class DictTypeRequest {

    @NotBlank(message = "字典类型名不能为空")
    private String dictTypeName;

    @NotBlank(message = "字典类型值不能为空")
    private String dictTypeValue;

    private String remark;
}
