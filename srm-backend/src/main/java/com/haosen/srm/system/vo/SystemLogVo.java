package com.haosen.srm.system.vo;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.Data;

import java.time.LocalDateTime;

/** 五类日志共用的列表和详情出参，字段按日志类型按需返回。 */
@Data
@JsonInclude(JsonInclude.Include.NON_NULL)
public class SystemLogVo {
    private Long id;
    private String loginAccount;
    private String loginUserName;
    private LocalDateTime loginTime;
    private String loginIp;
    private String deviceName;
    private String userAgent;
    private Integer userType;
    private String loginType;
    private String title;
    private String disk;
    private Integer businessType;
    private String method;
    private String requestMethod;
    private Integer operatorType;
    private String operName;
    private String operUrl;
    private String operIp;
    private String operParam;
    private String jsonResult;
    private Integer status;
    private String errorMsg;
    private LocalDateTime operTime;
    private String interfaceCode;
    private String interfaceName;
    private Integer callResult;
    private String requestParams;
    private String responseResult;
    private String operateUser;
    private LocalDateTime operateTime;
    private String infCode;
    private String infName;
    private Integer infType;
    private String infRequestParams;
    private Integer infResult;
    private String infResponse;
    private LocalDateTime infCallTime;
    private String infCallUser;
    private String code;
    private String name;
    private String requestText;
    private Integer result;
    private String responseText;
    private String createUser;
    private LocalDateTime createTime;
}
