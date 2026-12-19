package com.haosen.srm.dict.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

/** 字典条目新增和编辑请求。 */
@Data
public class DictItemRequest {

    private String itemCode;

    @NotBlank(message = "字典名称不能为空")
    private String itemName;

    private String enName;

    @NotBlank(message = "字典值不能为空")
    private String itemValue;

    private String itemDescription;

    private String remark;

    private String itemState;
}
