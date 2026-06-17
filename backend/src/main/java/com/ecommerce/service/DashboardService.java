package com.ecommerce.service;

import com.ecommerce.dto.DashboardStatsDto;
import com.ecommerce.dto.DashboardStatsDto.MonthlyRevenue;
import com.ecommerce.dto.DashboardStatsDto.TopProductDto;
import com.ecommerce.dto.OrderDto;
import com.ecommerce.model.Order;
import com.ecommerce.model.OrderItem;
import com.ecommerce.repository.OrderRepository;
import com.ecommerce.repository.ProductRepository;
import com.ecommerce.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class DashboardService {

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private OrderService orderService;

    public DashboardStatsDto getDashboardStats() {
        List<Order> allOrders = orderRepository.findAll();
        
        // 1. Calculate Total Revenue (only DELIVERED orders)
        BigDecimal totalRevenue = allOrders.stream()
                .filter(o -> o.getStatus() == Order.Status.DELIVERED)
                .map(Order::getTotalAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        // 2. Counts
        long totalOrdersCount = allOrders.size();
        long totalProductsCount = productRepository.count();
        long totalUsersCount = userRepository.count();

        // 3. Recent Orders (limit to 5)
        List<OrderDto> recentOrders = allOrders.stream()
                .sorted(Comparator.comparing(Order::getCreatedAt).reversed())
                .limit(5)
                .map(orderService::convertToDto)
                .collect(Collectors.toList());

        // 4. Order Status Counts
        Map<String, Long> statusCounts = allOrders.stream()
                .collect(Collectors.groupingBy(o -> o.getStatus().name(), Collectors.counting()));
        
        // Ensure all statuses have a value (even if 0)
        for (Order.Status status : Order.Status.values()) {
            statusCounts.putIfAbsent(status.name(), 0L);
        }

        // 5. Monthly Revenue (DELIVERED orders grouped by Month)
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("MMM yyyy");
        Map<String, BigDecimal> monthlyRevMap = allOrders.stream()
                .filter(o -> o.getStatus() == Order.Status.DELIVERED)
                .collect(Collectors.groupingBy(
                        o -> o.getCreatedAt().format(formatter),
                        Collectors.reducing(BigDecimal.ZERO, Order::getTotalAmount, BigDecimal::add)
                ));

        List<MonthlyRevenue> monthlyRevenueList = new ArrayList<>();
        monthlyRevMap.forEach((month, revenue) -> monthlyRevenueList.add(new MonthlyRevenue(month, revenue)));
        // Sort by month (implied order or custom sorting, let's keep it as is or sort by insertion/chronological if possible)
        // For H2 seed data, sorting by chronological is nice.
        
        // 6. Top Products (based on quantities sold in order items of non-cancelled orders)
        Map<Long, TopProductAccumulator> topProdMap = new HashMap<>();
        for (Order order : allOrders) {
            if (order.getStatus() != Order.Status.CANCELLED) {
                for (OrderItem item : order.getItems()) {
                    Long prodId = item.getProduct().getId();
                    String name = item.getProduct().getName();
                    String imgUrl = item.getProduct().getImageUrl();
                    BigDecimal itemRevenue = item.getPrice().multiply(BigDecimal.valueOf(item.getQuantity()));
                    
                    TopProductAccumulator acc = topProdMap.computeIfAbsent(prodId, k -> new TopProductAccumulator(name, imgUrl));
                    acc.add(item.getQuantity(), itemRevenue);
                }
            }
        }

        List<TopProductDto> topProducts = topProdMap.entrySet().stream()
                .map(entry -> TopProductDto.builder()
                        .productId(entry.getKey())
                        .productName(entry.getValue().name)
                        .imageUrl(entry.getValue().imageUrl)
                        .quantitySold(entry.getValue().quantity)
                        .totalSales(entry.getValue().sales)
                        .build())
                .sorted(Comparator.comparing(TopProductDto::getQuantitySold).reversed())
                .limit(5)
                .collect(Collectors.toList());

        return DashboardStatsDto.builder()
                .totalRevenue(totalRevenue)
                .totalOrders(totalOrdersCount)
                .totalProducts(totalProductsCount)
                .totalUsers(totalUsersCount)
                .recentOrders(recentOrders)
                .monthlyRevenue(monthlyRevenueList)
                .orderStatusCounts(statusCounts)
                .topProducts(topProducts)
                .build();
    }

    private static class TopProductAccumulator {
        String name;
        String imageUrl;
        long quantity = 0;
        BigDecimal sales = BigDecimal.ZERO;

        TopProductAccumulator(String name, String imageUrl) {
            this.name = name;
            this.imageUrl = imageUrl;
        }

        void add(int qty, BigDecimal rev) {
            this.quantity += qty;
            this.sales = this.sales.add(rev);
        }
    }
}
