package com.haosen.srm.system.query;

import lombok.Data;

/** 日志列表的统一查询参数。字段按老系统页面参数兼容保留。 */
@Data
public class SystemLogQuery {
    private int page = 1;
    private int pageSize = 10;
    private int pageOffset;
    private String loginAccount;
    private String loginUserName;
    private String loginIp;
    private String title;
    private Integer businessType;
    private String optUserName;
    private String infCode;
    private String infName;
    private String requestParams;
    private Integer callResult;
    private Integer infResult;
    private String billCode;
    private Integer successFlag;
    private String startTime;
    private String endTime;
}
