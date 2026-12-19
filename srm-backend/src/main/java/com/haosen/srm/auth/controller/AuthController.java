package com.haosen.srm.auth.controller;

import com.haosen.srm.auth.dto.LoginRequest;
import com.haosen.srm.auth.dto.WecomLoginRequest;
import com.haosen.srm.auth.service.AuthService;
import com.haosen.srm.auth.vo.AuthResponseVo;
import com.haosen.srm.auth.vo.UserProfileVo;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "认证与用户", description = "账号密码登录、企微 H5 OAuth2 免登、当前用户信息")
@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @Operation(summary = "账号密码登录（Demo）")
    @PostMapping("/login")
    public AuthResponseVo login(@Valid @RequestBody LoginRequest request) {
        return authService.login(request);
    }

    @Operation(summary = "企业微信 H5 OAuth2 免登预留接口")
    @PostMapping("/wecom/login")
    public AuthResponseVo wecomLogin(@RequestParam(required = false) String code) {
        WecomLoginRequest request = new WecomLoginRequest();
        request.setCode(code);
        return authService.wecomLogin(request);
    }

    @Operation(summary = "获取当前登录用户信息")
    @GetMapping("/me")
    public UserProfileVo me() {
        return authService.currentUser();
    }
}
