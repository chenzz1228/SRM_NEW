package com.haosen.srm.auth;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * 认证控制器（含账号登录与企业微信 H5 免登预留入口）。
 */
@Tag(name = "认证与用户", description = "账号密码登录、企微 H5 OAuth2 免登、当前用户信息")
@RestController
@RequestMapping("/api/auth")
public class AuthController {

    public record LoginRequest(String username, String password) {}

    public record UserProfile(
        String id,
        String username,
        String name,
        String role,
        String department,
        List<String> permissions
    ) {}

    @Operation(summary = "账号密码登录（Demo）")
    @PostMapping("/login")
    public Map<String, Object> login(@RequestBody LoginRequest req) {
        String name = (req.username() == null || req.username().isBlank()) ? "admin" : req.username();
        return Map.of(
            "token", "demo-jwt-" + UUID.randomUUID(),
            "user", new UserProfile(
                "1001",
                name,
                "admin".equalsIgnoreCase(name) ? "采购管理员" : name,
                "BUYER_ADMIN",
                "供应链管理部",
                List.of("orders:list", "orders:create", "orders:edit", "orders:delete")
            )
        );
    }

    @Operation(summary = "企业微信 H5 OAuth2 免登预留接口")
    @PostMapping("/wecom/login")
    public Map<String, Object> wecomLogin(@RequestParam(required = false) String code) {
        // 后期在此调用企微 getuserinfo 接口用 code 换取 userid，再签发 JWT / Keycloak Token
        return Map.of(
            "token", "wecom-jwt-" + UUID.randomUUID(),
            "wecomCode", code == null ? "MOCK_WECOM_CODE" : code,
            "user", new UserProfile(
                "2001",
                "wecom_buyer",
                "企微采购专员（H5）",
                "BUYER",
                "战略采购部",
                List.of("orders:list", "orders:create", "orders:edit")
            )
        );
    }

    @Operation(summary = "获取当前登录用户信息")
    @GetMapping("/me")
    public UserProfile me() {
        return new UserProfile(
            "1001",
            "admin",
            "采购管理员",
            "BUYER_ADMIN",
            "供应链管理部",
            List.of("orders:list", "orders:create", "orders:edit", "orders:delete")
        );
    }
}
