package com.haosen.srm.auth.vo;

import lombok.AllArgsConstructor;
import lombok.Data;

import java.util.List;

@Data
@AllArgsConstructor
public class UserProfileVo {
    private String id;
    private String username;
    private String name;
    private String role;
    private String department;
    private List<String> permissions;
}
