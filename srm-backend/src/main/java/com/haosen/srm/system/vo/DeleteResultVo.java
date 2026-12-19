package com.haosen.srm.system.vo;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class DeleteResultVo {
    private Long id;
    private boolean deleted;
}
