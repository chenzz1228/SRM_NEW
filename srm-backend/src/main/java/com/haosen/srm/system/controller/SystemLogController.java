package com.haosen.srm.system.controller;

import com.haosen.srm.common.PageResult;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.EmptyResultDataAccessException;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

/**
 * Read-only log queries migrated from the legacy system log pages.
 * All table names are fixed constants and all user input is passed as SQL parameters.
 */
@Tag(name = "系统管理 - 日志管理", description = "登录、操作、SAP、OA 与影像接口日志")
@RestController
@RequestMapping("/api/logs")
@RequiredArgsConstructor
public class SystemLogController {

    private final JdbcTemplate jdbcTemplate;

    @Operation(summary = "分页查询登录日志")
    @GetMapping("/login")
    public PageResult<Map<String, Object>> login(
        @RequestParam(defaultValue = "1") int page,
        @RequestParam(defaultValue = "10") int pageSize,
        @RequestParam(required = false) String loginAccount,
        @RequestParam(required = false) String loginUserName,
        @RequestParam(required = false) String loginIp,
        @RequestParam(required = false) String startTime,
        @RequestParam(required = false) String endTime
    ) {
        String select = "SELECT aa.id AS id, aa.accountname AS loginAccount, "
            + "aa.username AS loginUserName, aa.logintime AS loginTime, aa.loginip AS loginIp, "
            + "aa.device_name AS deviceName, aa.user_agent AS userAgent, "
            + "COALESCE(su.user_type, CASE WHEN aa.supplier_id IS NOT NULL THEN 1 ELSE 0 END) AS userType, "
            + "aa.login_type AS loginType FROM log_user_login aa "
            + "LEFT JOIN sp_user su ON su.id = aa.userid";
        List<Object> params = new ArrayList<>();
        StringBuilder where = new StringBuilder(" WHERE 1 = 1");
        if (StringUtils.hasText(loginAccount)) {
            where.append(" AND aa.accountname = ?");
            params.add(loginAccount.trim());
        }
        if (StringUtils.hasText(loginUserName)) {
            where.append(" AND aa.username LIKE ?");
            params.add(like(loginUserName));
        }
        if (StringUtils.hasText(loginIp)) {
            where.append(" AND aa.loginip LIKE ?");
            params.add(like(loginIp));
        }
        appendDateRange(where, params, "aa.logintime", defaultStart(startTime, 7), endTime);
        return page(select, " FROM log_user_login aa", where.toString(), " ORDER BY aa.id DESC", params, page, pageSize);
    }

    @Operation(summary = "分页查询操作日志")
    @GetMapping("/operation")
    public PageResult<Map<String, Object>> operation(
        @RequestParam(defaultValue = "1") int page,
        @RequestParam(defaultValue = "10") int pageSize,
        @RequestParam(required = false) String title,
        @RequestParam(required = false) Integer businessType,
        @RequestParam(required = false) String optUserName,
        @RequestParam(required = false) String startTime,
        @RequestParam(required = false) String endTime
    ) {
        String select = "SELECT oper_id AS id, title, disk, business_type AS businessType, method, "
            + "request_method AS requestMethod, operator_type AS operatorType, oper_name AS operName, "
            + "oper_url AS operUrl, oper_ip AS operIp, LEFT(oper_param, 200) AS operParam, "
            + "LEFT(json_result, 200) AS jsonResult, status, LEFT(error_msg, 200) AS errorMsg, oper_time AS operTime FROM sys_oper_log";
        List<Object> params = new ArrayList<>();
        StringBuilder where = new StringBuilder(" WHERE 1 = 1");
        if (StringUtils.hasText(title)) {
            where.append(" AND title LIKE ?");
            params.add(like(title));
        }
        if (businessType != null && businessType >= 0) {
            where.append(" AND business_type = ?");
            params.add(businessType);
        }
        if (StringUtils.hasText(optUserName)) {
            where.append(" AND oper_name LIKE ?");
            params.add(like(optUserName));
        }
        appendDateRange(where, params, "oper_time", defaultStart(startTime, 7), endTime);
        return page(select, " FROM sys_oper_log", where.toString(), " ORDER BY oper_id DESC", params, page, pageSize);
    }

    @Operation(summary = "分页查询 SAP 接口日志")
    @GetMapping("/sap")
    public PageResult<Map<String, Object>> sap(
        @RequestParam(defaultValue = "1") int page,
        @RequestParam(defaultValue = "10") int pageSize,
        @RequestParam(required = false) String infCode,
        @RequestParam(required = false) String infName,
        @RequestParam(required = false) String requestParams,
        @RequestParam(required = false) Integer callResult,
        @RequestParam(required = false) String startTime,
        @RequestParam(required = false) String endTime
    ) {
        String select = "SELECT id, interface_code AS interfaceCode, interface_name AS interfaceName, "
            + "call_result AS callResult, LEFT(request_params, 200) AS requestParams, "
            + "LEFT(response_result, 200) AS responseResult, "
            + "operate_user AS operateUser, operate_time AS operateTime FROM log_sap_interface";
        List<Object> params = new ArrayList<>();
        StringBuilder where = new StringBuilder(" WHERE 1 = 1");
        if (StringUtils.hasText(infCode)) {
            where.append(" AND interface_code LIKE ?");
            params.add(like(infCode));
        }
        if (StringUtils.hasText(infName)) {
            where.append(" AND interface_name LIKE ?");
            params.add(like(infName));
        }
        if (StringUtils.hasText(requestParams)) {
            where.append(" AND request_params LIKE ?");
            params.add(like(requestParams));
        }
        if (callResult != null && callResult >= 0) {
            where.append(" AND call_result = ?");
            params.add(callResult);
        }
        appendDateRange(where, params, "operate_time", defaultStart(startTime, 7), endTime);
        return page(select, " FROM log_sap_interface", where.toString(), " ORDER BY id DESC", params, page, pageSize);
    }

    @Operation(summary = "分页查询 OA 接口日志")
    @GetMapping("/oa")
    public PageResult<Map<String, Object>> oa(
        @RequestParam(defaultValue = "1") int page,
        @RequestParam(defaultValue = "10") int pageSize,
        @RequestParam(required = false) String infCode,
        @RequestParam(required = false) String infName,
        @RequestParam(required = false) String requestParams,
        @RequestParam(required = false) Integer infResult,
        @RequestParam(required = false) String startTime,
        @RequestParam(required = false) String endTime
    ) {
        String select = "SELECT id, inf_code AS infCode, inf_name AS infName, inf_type AS infType, "
            + "LEFT(inf_request_params, 200) AS infRequestParams, inf_result AS infResult, "
            + "LEFT(inf_response, 200) AS infResponse, "
            + "inf_call_time AS infCallTime, inf_call_user AS infCallUser FROM log_third_party_interface";
        List<Object> params = new ArrayList<>();
        StringBuilder where = new StringBuilder(" WHERE inf_type = 1");
        if (StringUtils.hasText(infCode)) {
            where.append(" AND inf_code LIKE ?");
            params.add(like(infCode));
        }
        if (StringUtils.hasText(infName)) {
            where.append(" AND inf_name LIKE ?");
            params.add(like(infName));
        }
        if (StringUtils.hasText(requestParams)) {
            where.append(" AND inf_request_params LIKE ?");
            params.add(like(requestParams));
        }
        if (infResult != null && infResult >= 0) {
            where.append(" AND inf_result = ?");
            params.add(infResult);
        }
        appendDateRange(where, params, "inf_call_time", defaultStart(startTime, 7), endTime);
        return page(select, " FROM log_third_party_interface", where.toString(), " ORDER BY id DESC", params, page, pageSize);
    }

    @Operation(summary = "分页查询影像接口日志")
    @GetMapping("/image")
    public PageResult<Map<String, Object>> image(
        @RequestParam(defaultValue = "1") int page,
        @RequestParam(defaultValue = "10") int pageSize,
        @RequestParam(required = false) String billCode,
        @RequestParam(required = false) Integer successFlag,
        @RequestParam(required = false) String startTime,
        @RequestParam(required = false) String endTime
    ) {
        String select = "SELECT id, code, name, LEFT(request_text, 200) AS requestText, result, "
            + "LEFT(response_text, 200) AS responseText, create_user AS createUser, create_time AS createTime FROM ps_api_log";
        List<Object> params = new ArrayList<>();
        StringBuilder where = new StringBuilder(" WHERE 1 = 1");
        if (StringUtils.hasText(billCode)) {
            where.append(" AND request_text LIKE ?");
            params.add(like(billCode));
        }
        if (successFlag != null && successFlag >= 0) {
            where.append(" AND result = ?");
            params.add(successFlag);
        }
        appendDateRange(where, params, "create_time", defaultStart(startTime, 3), endTime);
        return page(select, " FROM ps_api_log", where.toString(), " ORDER BY id DESC", params, page, pageSize);
    }

    @Operation(summary = "查询日志详情")
    @GetMapping("/{type}/{id}")
    public Map<String, Object> detail(@PathVariable String type, @PathVariable long id) {
        String select;
        String detailCondition;
        switch (type) {
            case "login" -> {
                select = "SELECT aa.id AS id, aa.accountname AS loginAccount, aa.username AS loginUserName, aa.logintime AS loginTime, "
                    + "aa.loginip AS loginIp, aa.device_name AS deviceName, aa.user_agent AS userAgent, "
                    + "COALESCE(su.user_type, CASE WHEN aa.supplier_id IS NOT NULL THEN 1 ELSE 0 END) AS userType, "
                    + "aa.login_type AS loginType FROM log_user_login aa LEFT JOIN sp_user su ON su.id = aa.userid";
                detailCondition = "aa.id = ?";
            }
            case "operation" -> {
                select = "SELECT oper_id AS id, title, disk, business_type AS businessType, method, request_method AS requestMethod, "
                    + "operator_type AS operatorType, oper_name AS operName, oper_url AS operUrl, oper_ip AS operIp, "
                    + "oper_param AS operParam, json_result AS jsonResult, status, error_msg AS errorMsg, oper_time AS operTime "
                    + "FROM sys_oper_log";
                detailCondition = "oper_id = ?";
            }
            case "sap" -> {
                select = "SELECT id, interface_code AS interfaceCode, interface_name AS interfaceName, call_result AS callResult, "
                    + "request_params AS requestParams, response_result AS responseResult, operate_user AS operateUser, operate_time AS operateTime "
                    + "FROM log_sap_interface";
                detailCondition = "id = ?";
            }
            case "oa" -> {
                select = "SELECT id, inf_code AS infCode, inf_name AS infName, inf_result AS infResult, inf_request_params AS infRequestParams, "
                    + "inf_response AS infResponse, inf_call_time AS infCallTime, inf_call_user AS infCallUser "
                    + "FROM log_third_party_interface";
                detailCondition = "inf_type = 1 AND id = ?";
            }
            case "image" -> {
                select = "SELECT id, code, name, request_text AS requestText, result, response_text AS responseText, "
                    + "create_user AS createUser, create_time AS createTime FROM ps_api_log";
                detailCondition = "id = ?";
            }
            default -> throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "未知日志类型: " + type);
        }
        try {
            return jdbcTemplate.queryForMap(select + " WHERE " + detailCondition, id);
        } catch (EmptyResultDataAccessException ex) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "日志记录不存在: " + id);
        }
    }

    private PageResult<Map<String, Object>> page(
        String select,
        String countFrom,
        String where,
        String order,
        List<Object> params,
        int page,
        int pageSize
    ) {
        int safePage = Math.max(page, 1);
        int safePageSize = Math.min(Math.max(pageSize, 1), 100);
        Number count = jdbcTemplate.queryForObject(
            "SELECT COUNT(*) " + countFrom + where,
            Number.class,
            params.toArray()
        );
        List<Object> queryParams = new ArrayList<>(params);
        queryParams.add((safePage - 1) * safePageSize);
        queryParams.add(safePageSize);
        List<Map<String, Object>> rows = jdbcTemplate.queryForList(
            select + where + order + " LIMIT ?, ?",
            queryParams.toArray()
        );
        return new PageResult<>(rows, count == null ? 0 : count.longValue(), safePage, safePageSize);
    }

    private static String like(String value) {
        return "%" + value.trim() + "%";
    }

    private static String defaultStart(String value, int days) {
        if (StringUtils.hasText(value)) return value;
        return LocalDate.now(ZoneId.of("Asia/Shanghai")).minusDays(days).toString();
    }

    private static void appendDateRange(
        StringBuilder where,
        List<Object> params,
        String column,
        String start,
        String end
    ) {
        if (StringUtils.hasText(start)) {
            where.append(" AND ").append(column).append(" >= ?");
            params.add(start.trim().length() == 10 ? start.trim() + " 00:00:00" : start.trim());
        }
        if (StringUtils.hasText(end)) {
            where.append(" AND ").append(column).append(" <= ?");
            params.add(end.trim().length() == 10 ? end.trim() + " 23:59:59" : end.trim());
        }
    }

}
