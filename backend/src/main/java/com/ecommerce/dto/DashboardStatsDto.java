package com.ecommerce.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DashboardStatsDto {
    private BigDecimal totalRevenue;
    private Long totalOrders;
    private Long totalProducts;
    private Long totalUsers;
    private List<OrderDto> recentOrders;
    private List<MonthlyRevenue> monthlyRevenue;
    private Map<String, Long> orderStatusCounts;
    private List<TopProductDto> topProducts;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class MonthlyRevenue {
        private String month; // e.g., "Jan", "Feb" or "2026-06"
        private BigDecimal revenue;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class TopProductDto {
        private Long productId;
        private String productName;
        private String imageUrl;
        private Long quantitySold;
        private BigDecimal totalSales;
    }
}
