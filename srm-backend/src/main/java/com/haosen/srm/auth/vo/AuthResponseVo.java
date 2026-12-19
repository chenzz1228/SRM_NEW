package com.haosen.srm.auth.vo;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class AuthResponseVo {
    private String token;
    private String wecomCode;
    private UserProfileVo user;
}
