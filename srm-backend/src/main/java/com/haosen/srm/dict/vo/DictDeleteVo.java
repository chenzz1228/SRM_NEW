package com.haosen.srm.dict.vo;

import lombok.AllArgsConstructor;
import lombok.Data;

/** 字典管理删除结果。 */
@Data
@AllArgsConstructor
public class DictDeleteVo {
    private Long id;
    private boolean success;
}
