package com.haosen.srm.system.service;

import com.haosen.srm.common.PageResult;
import com.haosen.srm.common.BusinessException;
import com.haosen.srm.system.mapper.SystemLogMapper;
import com.haosen.srm.system.query.SystemLogQuery;
import com.haosen.srm.system.vo.SystemLogVo;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.ZoneId;
import java.util.List;

@Service
@RequiredArgsConstructor
public class SystemLogService {

    private final SystemLogMapper mapper;

    public PageResult<SystemLogVo> list(String type, SystemLogQuery query) {
        normalize(query, type);
        long total = count(type, query);
        if (total == 0) {
            return new PageResult<>(List.of(), 0, query.getPage(), query.getPageSize());
        }
        List<SystemLogVo> rows = switch (type) {
            case "login" -> mapper.selectLogin(query);
            case "operation" -> mapper.selectOperation(query);
            case "sap" -> mapper.selectSap(query);
            case "oa" -> mapper.selectOa(query);
            case "image" -> mapper.selectImage(query);
            default -> throw new IllegalStateException("日志类型已在 normalize 中校验");
        };
        return new PageResult<>(rows, total, query.getPage(), query.getPageSize());
    }

    public SystemLogVo detail(String type, long id) {
        if (id <= 0) throw BusinessException.badRequest("日志编号必须大于 0");
        SystemLogVo result = switch (type) {
            case "login" -> mapper.selectLoginDetail(id);
            case "operation" -> mapper.selectOperationDetail(id);
            case "sap" -> mapper.selectSapDetail(id);
            case "oa" -> mapper.selectOaDetail(id);
            case "image" -> mapper.selectImageDetail(id);
            default -> throw BusinessException.badRequest("未知日志类型: " + type);
        };
        if (result == null) throw BusinessException.notFound("日志记录不存在: " + id);
        return result;
    }

    private void normalize(SystemLogQuery query, String type) {
        if (!List.of("login", "operation", "sap", "oa", "image").contains(type)) {
            throw BusinessException.badRequest("未知日志类型: " + type);
        }
        query.setPage(Math.max(query.getPage(), 1));
        query.setPageSize(Math.min(Math.max(query.getPageSize(), 1), 100));
        int days = "image".equals(type) ? 3 : 7;
        LocalDate today = LocalDate.now(ZoneId.of("Asia/Shanghai"));
        query.setStartTime(normalizeTime(query.getStartTime(), today.minusDays(days), true));
        query.setEndTime(normalizeTime(query.getEndTime(), today, false));
        query.setPageOffset((query.getPage() - 1) * query.getPageSize());
    }

    private long count(String type, SystemLogQuery query) {
        return switch (type) {
            case "login" -> mapper.countLogin(query);
            case "operation" -> mapper.countOperation(query);
            case "sap" -> mapper.countSap(query);
            case "oa" -> mapper.countOa(query);
            case "image" -> mapper.countImage(query);
            default -> throw new IllegalStateException("日志类型已在 normalize 中校验");
        };
    }

    private String normalizeTime(String value, LocalDate fallback, boolean start) {
        if (value == null || value.isBlank()) {
            return fallback + (start ? " 00:00:00" : " 23:59:59");
        }
        String normalized = value.trim().replace('T', ' ');
        if (normalized.length() == 10) {
            return normalized + (start ? " 00:00:00" : " 23:59:59");
        }
        return normalized;
    }
}
