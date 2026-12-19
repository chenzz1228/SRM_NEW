package com.haosen.srm.demo;

import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * 采购订单 Demo 数据模型（金额字段坚持使用 BigDecimal）。
 */
public record PurchaseOrderDto(
    Long id,
    String orderNo,
    String supplierCode,
    String supplierName,
    String purchaseGroup,
    BigDecimal taxAmount,
    String currency,
    String status,
    String buyer,
    LocalDate deliveryDate,
    String remark
) {}
