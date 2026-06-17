package com.ecommerce.dto;

import com.ecommerce.model.Order.Status;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class OrderDto {
    private Long id;
    private UserDto user;
    private List<OrderItemDto> items;
    private BigDecimal totalAmount;
    private Status status;
    private String shippingAddress;
    private String paymentMethod;
    private LocalDateTime createdAt;
}
