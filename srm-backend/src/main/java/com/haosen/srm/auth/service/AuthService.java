package com.haosen.srm.auth.service;

import com.haosen.srm.auth.dto.LoginRequest;
import com.haosen.srm.auth.dto.WecomLoginRequest;
import com.haosen.srm.auth.vo.AuthResponseVo;
import com.haosen.srm.auth.vo.UserProfileVo;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

@Service
public class AuthService {

    public AuthResponseVo login(LoginRequest request) {
        String name = request.getUsername().trim();
        return new AuthResponseVo("demo-jwt-" + UUID.randomUUID(), null,
            new UserProfileVo("1001", name, "admin".equalsIgnoreCase(name) ? "采购管理员" : name,
                "BUYER_ADMIN", "供应链管理部",
                List.of("orders:list", "orders:create", "orders:edit", "orders:delete")));
    }

    public AuthResponseVo wecomLogin(WecomLoginRequest request) {
        String code = request == null || request.getCode() == null ? "MOCK_WECOM_CODE" : request.getCode();
        return new AuthResponseVo("wecom-jwt-" + UUID.randomUUID(), code,
            new UserProfileVo("2001", "wecom_buyer", "企微采购专员（H5）", "BUYER", "战略采购部",
                List.of("orders:list", "orders:create", "orders:edit")));
    }

    public UserProfileVo currentUser() {
        return new UserProfileVo("1001", "admin", "采购管理员", "BUYER_ADMIN", "供应链管理部",
            List.of("orders:list", "orders:create", "orders:edit", "orders:delete"));
    }
}
