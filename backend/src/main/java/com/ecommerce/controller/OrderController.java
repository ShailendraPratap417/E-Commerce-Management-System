package com.ecommerce.controller;

import com.ecommerce.dto.OrderDto;
import com.ecommerce.dto.OrderRequest;
import com.ecommerce.dto.OrderStatusRequest;
import com.ecommerce.model.User;
import com.ecommerce.repository.UserRepository;
import com.ecommerce.service.OrderService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
@CrossOrigin(origins = "http://localhost:5173")
public class OrderController {

    @Autowired
    private OrderService orderService;

    @Autowired
    private UserRepository userRepository;

    private User getUserFromAuth(Authentication auth) {
        String email = auth.getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Authenticated user not found"));
    }

    private String getRoleFromAuth(Authentication auth) {
        boolean isAdmin = auth.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        return isAdmin ? "ADMIN" : "CUSTOMER";
    }

    @PostMapping
    public ResponseEntity<OrderDto> placeOrder(Authentication authentication, @Valid @RequestBody OrderRequest request) {
        User user = getUserFromAuth(authentication);
        return new ResponseEntity<>(orderService.placeOrder(user.getId(), request), HttpStatus.CREATED);
    }

    @GetMapping
    public ResponseEntity<List<OrderDto>> getOrders(Authentication authentication) {
        User user = getUserFromAuth(authentication);
        String role = getRoleFromAuth(authentication);
        return ResponseEntity.ok(orderService.getOrders(user.getId(), role));
    }

    @GetMapping("/{id}")
    public ResponseEntity<OrderDto> getOrderById(Authentication authentication, @PathVariable Long id) {
        User user = getUserFromAuth(authentication);
        String role = getRoleFromAuth(authentication);
        return ResponseEntity.ok(orderService.getOrderById(id, user.getId(), role));
    }

    @PutMapping("/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<OrderDto> updateOrderStatus(@PathVariable Long id, @Valid @RequestBody OrderStatusRequest request) {
        return ResponseEntity.ok(orderService.updateOrderStatus(id, request.getStatus()));
    }
}
