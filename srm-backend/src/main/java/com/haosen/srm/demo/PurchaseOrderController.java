package com.haosen.srm.demo;

import com.haosen.srm.common.PageResult;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;

/**
 * 采购订单 Demo REST 控制器（内存存储，零数据库依赖即可跑通全链路 CRUD）。
 */
@Tag(name = "采购订单 Demo", description = "演示 Refine + Ant Design 5 与 Java 21 Spring Boot 3 对接")
@RestController
@RequestMapping("/api/orders")
public class PurchaseOrderController {

    private final Map<Long, PurchaseOrderDto> store = new ConcurrentHashMap<>();
    private final AtomicLong idSeq = new AtomicLong(1000);

    public PurchaseOrderController() {
        seed(new PurchaseOrderDto(idSeq.incrementAndGet(), "PO2026120001", "SUP00102", "江苏恒瑞医药包装有限公司", "原料采购组", new BigDecimal("128500.00"), "CNY", "APPROVED", "张三", LocalDate.of(2026, 12, 28), "常规包材季度补货"));
        seed(new PurchaseOrderDto(idSeq.incrementAndGet(), "PO2026120002", "SUP00215", "上海迈瑞精密仪器有限公司", "设备采购组", new BigDecimal("456000.00"), "CNY", "PENDING", "李四", LocalDate.of(2027, 1, 10), "研发实验室分析设备"));
        seed(new PurchaseOrderDto(idSeq.incrementAndGet(), "PO2026120003", "SUP00388", "苏州金宏气体股份有限公司", "综合采购组", new BigDecimal("63200.50"), "CNY", "DRAFT", "王五", LocalDate.of(2026, 12, 25), "高纯氮气月度采购"));
        seed(new PurchaseOrderDto(idSeq.incrementAndGet(), "PO2026120004", "SUP00419", "国药控股化学试剂有限公司", "研发采购组", new BigDecimal("89400.00"), "CNY", "CONFIRMED", "赵六", LocalDate.of(2027, 1, 5), "临床批次试剂"));
        seed(new PurchaseOrderDto(idSeq.incrementAndGet(), "PO2026120005", "SUP00501", "无锡药明康德新药开发有限公司", "外包服务组", new BigDecimal("320000.00"), "CNY", "PENDING", "张三", LocalDate.of(2027, 1, 18), "委托检测服务单"));
    }

    private void seed(PurchaseOrderDto dto) {
        store.put(dto.id(), dto);
    }

    @Operation(summary = "分页查询采购订单")
    @GetMapping
    public PageResult<PurchaseOrderDto> list(
        @RequestParam(defaultValue = "1") int page,
        @RequestParam(defaultValue = "10") int pageSize,
        @RequestParam(required = false) String keyword,
        @RequestParam(required = false) String status
    ) {
        List<PurchaseOrderDto> filtered = store.values().stream()
            .filter(o -> status == null || status.isBlank() || status.equalsIgnoreCase(o.status()))
            .filter(o -> {
                if (keyword == null || keyword.isBlank()) return true;
                String kw = keyword.toLowerCase();
                return o.orderNo().toLowerCase().contains(kw)
                    || o.supplierName().toLowerCase().contains(kw)
                    || o.supplierCode().toLowerCase().contains(kw);
            })
            .sorted(Comparator.comparing(PurchaseOrderDto::id).reversed())
            .toList();

        int fromIndex = Math.max(0, (page - 1) * pageSize);
        int toIndex = Math.min(filtered.size(), fromIndex + pageSize);
        List<PurchaseOrderDto> slice = fromIndex >= filtered.size() ? List.of() : filtered.subList(fromIndex, toIndex);
        return new PageResult<>(slice, filtered.size(), page, pageSize);
    }

    @Operation(summary = "查询单个采购订单")
    @GetMapping("/{id}")
    public PurchaseOrderDto getOne(@PathVariable Long id) {
        PurchaseOrderDto dto = store.get(id);
        if (dto == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "订单不存在: " + id);
        }
        return dto;
    }

    @Operation(summary = "新增采购订单")
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public PurchaseOrderDto create(@RequestBody PurchaseOrderDto body) {
        long id = idSeq.incrementAndGet();
        String orderNo = (body.orderNo() == null || body.orderNo().isBlank())
            ? "PO202612" + String.format("%04d", id)
            : body.orderNo();
        PurchaseOrderDto created = new PurchaseOrderDto(
            id,
            orderNo,
            body.supplierCode() == null ? "SUP00999" : body.supplierCode(),
            body.supplierName(),
            body.purchaseGroup() == null ? "综合采购组" : body.purchaseGroup(),
            body.taxAmount() == null ? BigDecimal.ZERO : body.taxAmount(),
            body.currency() == null ? "CNY" : body.currency(),
            body.status() == null ? "DRAFT" : body.status(),
            body.buyer() == null ? "采购管理员" : body.buyer(),
            body.deliveryDate() == null ? LocalDate.now().plusDays(15) : body.deliveryDate(),
            body.remark()
        );
        store.put(id, created);
        return created;
    }

    @Operation(summary = "修改采购订单")
    @PutMapping("/{id}")
    public PurchaseOrderDto update(@PathVariable Long id, @RequestBody PurchaseOrderDto body) {
        PurchaseOrderDto existing = store.get(id);
        if (existing == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "订单不存在: " + id);
        }
        PurchaseOrderDto updated = new PurchaseOrderDto(
            id,
            body.orderNo() != null ? body.orderNo() : existing.orderNo(),
            body.supplierCode() != null ? body.supplierCode() : existing.supplierCode(),
            body.supplierName() != null ? body.supplierName() : existing.supplierName(),
            body.purchaseGroup() != null ? body.purchaseGroup() : existing.purchaseGroup(),
            body.taxAmount() != null ? body.taxAmount() : existing.taxAmount(),
            body.currency() != null ? body.currency() : existing.currency(),
            body.status() != null ? body.status() : existing.status(),
            body.buyer() != null ? body.buyer() : existing.buyer(),
            body.deliveryDate() != null ? body.deliveryDate() : existing.deliveryDate(),
            body.remark() != null ? body.remark() : existing.remark()
        );
        store.put(id, updated);
        return updated;
    }

    @Operation(summary = "删除采购订单")
    @DeleteMapping("/{id}")
    public Map<String, Object> delete(@PathVariable Long id) {
        store.remove(id);
        return Map.of("id", id, "deleted", true);
    }
}
