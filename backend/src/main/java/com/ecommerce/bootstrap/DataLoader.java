package com.ecommerce.bootstrap;

import com.ecommerce.model.*;
import com.ecommerce.model.User.Role;
import com.ecommerce.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

@Component
public class DataLoader implements CommandLineRunner {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private CategoryRepository categoryRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private CartRepository cartRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public void run(String... args) throws Exception {
        if (userRepository.count() > 0) {
            return; // DB already seeded
        }

        // 1. Seed Users
        User admin = User.builder()
                .name("Admin Manager")
                .email("admin@ecommerce.com")
                .password(passwordEncoder.encode("admin123"))
                .role(Role.ADMIN)
                .phone("+1 555-0199")
                .address("100 Admin HQ, Silicon Valley, CA")
                .build();
        userRepository.save(admin);

        User customer = User.builder()
                .name("John Doe")
                .email("john@example.com")
                .password(passwordEncoder.encode("john123"))
                .role(Role.CUSTOMER)
                .phone("+1 555-0144")
                .address("456 Oak Avenue, Chicago, IL")
                .build();
        User savedCustomer = userRepository.save(customer);

        // Seed another customer
        User customer2 = User.builder()
                .name("Jane Smith")
                .email("jane@example.com")
                .password(passwordEncoder.encode("jane123"))
                .role(Role.CUSTOMER)
                .phone("+1 555-0188")
                .address("789 Pine Road, Seattle, WA")
                .build();
        User savedCustomer2 = userRepository.save(customer2);

        // Create Carts for Customers
        cartRepository.save(Cart.builder().user(savedCustomer).build());
        cartRepository.save(Cart.builder().user(savedCustomer2).build());

        // 2. Seed Categories
        Category electronics = Category.builder()
                .name("Electronics")
                .description("Smartphones, laptops, accessories, and gadgets")
                .imageUrl("https://images.unsplash.com/photo-1498049794561-7780e7231661?w=500&auto=format&fit=crop&q=60")
                .build();
        Category clothing = Category.builder()
                .name("Clothing")
                .description("Men, women, and kids apparel")
                .imageUrl("https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?w=500&auto=format&fit=crop&q=60")
                .build();
        Category books = Category.builder()
                .name("Books")
                .description("Fiction, non-fiction, academic, and journals")
                .imageUrl("https://images.unsplash.com/photo-1495446815901-a7297e633e8d?w=500&auto=format&fit=crop&q=60")
                .build();
        Category homeGarden = Category.builder()
                .name("Home & Garden")
                .description("Furniture, decor, and gardening tools")
                .imageUrl("https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=500&auto=format&fit=crop&q=60")
                .build();
        Category sports = Category.builder()
                .name("Sports")
                .description("Athletic gear, fitness equipment, and outdoor goods")
                .imageUrl("https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=500&auto=format&fit=crop&q=60")
                .build();
        Category beauty = Category.builder()
                .name("Beauty")
                .description("Skincare, makeup, and personal care products")
                .imageUrl("https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=500&auto=format&fit=crop&q=60")
                .build();

        categoryRepository.saveAll(Arrays.asList(electronics, clothing, books, homeGarden, sports, beauty));

        // 3. Seed Products
        List<Product> products = new ArrayList<>();

        // Electronics
        products.add(Product.builder()
                .name("iPhone 15 Pro Max")
                .description("Experience the ultimate iPhone with titanium design, A17 Pro chip, and advanced camera system.")
                .price(new BigDecimal("1199.99"))
                .stockQuantity(15)
                .imageUrl("https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=500&auto=format&fit=crop&q=60")
                .category(electronics)
                .build());
        products.add(Product.builder()
                .name("MacBook Pro 16\"")
                .description("M3 Max power, Liquid Retina XDR display, up to 22 hours of battery life, built for pros.")
                .price(new BigDecimal("2499.99"))
                .stockQuantity(8)
                .imageUrl("https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=500&auto=format&fit=crop&q=60")
                .category(electronics)
                .build());
        products.add(Product.builder()
                .name("Sony WH-1000XM5")
                .description("Industry-leading noise cancelling wireless headphones with exceptional sound and call quality.")
                .price(new BigDecimal("349.99"))
                .stockQuantity(30)
                .imageUrl("https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&auto=format&fit=crop&q=60")
                .category(electronics)
                .build());

        // Clothing
        products.add(Product.builder()
                .name("Premium Denim Jacket")
                .description("Classic fit, durable cotton denim jacket with button closures and side pockets. Timeless style.")
                .price(new BigDecimal("79.99"))
                .stockQuantity(50)
                .imageUrl("https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=500&auto=format&fit=crop&q=60")
                .category(clothing)
                .build());
        products.add(Product.builder()
                .name("Minimalist Leather Sneakers")
                .description("Sleek low-top sneakers crafted from full-grain calfskin leather, comfortable for daily wear.")
                .price(new BigDecimal("120.00"))
                .stockQuantity(25)
                .imageUrl("https://images.unsplash.com/photo-1549298916-b41d501d3772?w=500&auto=format&fit=crop&q=60")
                .category(clothing)
                .build());
        products.add(Product.builder()
                .name("Wool Blend Trench Coat")
                .description("Elegant double-breasted wool-blend trench coat, perfect for formal and smart-casual layers.")
                .price(new BigDecimal("189.50"))
                .stockQuantity(20)
                .imageUrl("https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=500&auto=format&fit=crop&q=60")
                .category(clothing)
                .build());

        // Books
        products.add(Product.builder()
                .name("Atomic Habits")
                .description("An easy & proven way to build good habits & break bad ones, by James Clear.")
                .price(new BigDecimal("16.20"))
                .stockQuantity(100)
                .imageUrl("https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=500&auto=format&fit=crop&q=60")
                .category(books)
                .build());
        products.add(Product.builder()
                .name("The Hobbit")
                .description("Classic fantasy novel written by J.R.R. Tolkien, detailing Bilbo Baggins' epic quest.")
                .price(new BigDecimal("12.99"))
                .stockQuantity(85)
                .imageUrl("https://images.unsplash.com/photo-1629992101753-56c1ebff3b19?w=500&auto=format&fit=crop&q=60")
                .category(books)
                .build());

        // Home & Garden
        products.add(Product.builder()
                .name("Ergonomic Office Chair")
                .description("High-back mesh desk chair with adjustable armrests, lumbar support, and tilt mechanism.")
                .price(new BigDecimal("199.99"))
                .stockQuantity(12)
                .imageUrl("https://images.unsplash.com/photo-1505797149-43b0069ec26b?w=500&auto=format&fit=crop&q=60")
                .category(homeGarden)
                .build());
        products.add(Product.builder()
                .name("Modern Ceramic Vase Set")
                .description("Set of 3 minimalist ceramic vases, beautifully handmade for tabletop and mantle decor.")
                .price(new BigDecimal("45.00"))
                .stockQuantity(40)
                .imageUrl("https://images.unsplash.com/photo-1612196808214-b8e1d6145a8c?w=500&auto=format&fit=crop&q=60")
                .category(homeGarden)
                .build());
        products.add(Product.builder()
                .name("Self-Watering Planter")
                .description("Sleek indoor planter with water level indicator, perfect for herbs and houseplants.")
                .price(new BigDecimal("24.99"))
                .stockQuantity(60)
                .imageUrl("https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=500&auto=format&fit=crop&q=60")
                .category(homeGarden)
                .build());

        // Sports
        products.add(Product.builder()
                .name("Yoga Mat & Strap Set")
                .description("Eco-friendly, non-slip 6mm thick yoga mat with carry strap and block.")
                .price(new BigDecimal("35.00"))
                .stockQuantity(70)
                .imageUrl("https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=500&auto=format&fit=crop&q=60")
                .category(sports)
                .build());
        products.add(Product.builder()
                .name("Adjustable Dumbbells Set")
                .description("All-in-one adjustable dumbbells ranging from 5 to 52.5 lbs. Space-saving fitness gear.")
                .price(new BigDecimal("299.00"))
                .stockQuantity(15)
                .imageUrl("https://images.unsplash.com/photo-1638536532686-d610adfc8e5c?w=500&auto=format&fit=crop&q=60")
                .category(sports)
                .build());

        // Beauty
        products.add(Product.builder()
                .name("Hydrating Face Serum")
                .description("Advanced formula with hyaluronic acid and vitamin B5 for plump, glowing skin.")
                .price(new BigDecimal("28.00"))
                .stockQuantity(150)
                .imageUrl("https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=500&auto=format&fit=crop&q=60")
                .category(beauty)
                .build());
        products.add(Product.builder()
                .name("Organic Coconut Oil Balm")
                .description("100% natural, multi-use moisturizing balm for hair, skin, and nails.")
                .price(new BigDecimal("15.50"))
                .stockQuantity(200)
                .imageUrl("https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?w=500&auto=format&fit=crop&q=60")
                .category(beauty)
                .build());

        List<Product> savedProducts = productRepository.saveAll(products);

        // 4. Seed Orders (with dates spread across previous months for rich dashboard graphs)
        LocalDateTime now = LocalDateTime.now();

        // Order 1: Delivered (Jan 2026)
        Order o1 = Order.builder()
                .user(savedCustomer)
                .shippingAddress("456 Oak Avenue, Chicago, IL")
                .paymentMethod("Credit Card")
                .status(Order.Status.DELIVERED)
                .createdAt(now.minusMonths(5))
                .build();
        o1.getItems().add(OrderItem.builder().order(o1).product(savedProducts.get(0)).quantity(1).price(savedProducts.get(0).getPrice()).build()); // iPhone
        o1.getItems().add(OrderItem.builder().order(o1).product(savedProducts.get(6)).quantity(2).price(savedProducts.get(6).getPrice()).build()); // Atomic Habits
        o1.setTotalAmount(savedProducts.get(0).getPrice().add(savedProducts.get(6).getPrice().multiply(BigDecimal.valueOf(2))));
        orderRepository.save(o1);

        // Order 2: Delivered (Feb 2026)
        Order o2 = Order.builder()
                .user(savedCustomer2)
                .shippingAddress("789 Pine Road, Seattle, WA")
                .paymentMethod("PayPal")
                .status(Order.Status.DELIVERED)
                .createdAt(now.minusMonths(4))
                .build();
        o2.getItems().add(OrderItem.builder().order(o2).product(savedProducts.get(2)).quantity(2).price(savedProducts.get(2).getPrice()).build()); // Headphones
        o2.getItems().add(OrderItem.builder().order(o2).product(savedProducts.get(3)).quantity(1).price(savedProducts.get(3).getPrice()).build()); // Jacket
        o2.setTotalAmount(savedProducts.get(2).getPrice().multiply(BigDecimal.valueOf(2)).add(savedProducts.get(3).getPrice()));
        orderRepository.save(o2);

        // Order 3: Delivered (Mar 2026)
        Order o3 = Order.builder()
                .user(savedCustomer)
                .shippingAddress("456 Oak Avenue, Chicago, IL")
                .paymentMethod("Credit Card")
                .status(Order.Status.DELIVERED)
                .createdAt(now.minusMonths(3))
                .build();
        o3.getItems().add(OrderItem.builder().order(o3).product(savedProducts.get(1)).quantity(1).price(savedProducts.get(1).getPrice()).build()); // MacBook
        o3.setTotalAmount(savedProducts.get(1).getPrice());
        orderRepository.save(o3);

        // Order 4: Cancelled (Apr 2026)
        Order o4 = Order.builder()
                .user(savedCustomer2)
                .shippingAddress("789 Pine Road, Seattle, WA")
                .paymentMethod("Cash on Delivery")
                .status(Order.Status.CANCELLED)
                .createdAt(now.minusMonths(2))
                .build();
        o4.getItems().add(OrderItem.builder().order(o4).product(savedProducts.get(8)).quantity(1).price(savedProducts.get(8).getPrice()).build()); // Office Chair
        o4.setTotalAmount(savedProducts.get(8).getPrice());
        orderRepository.save(o4);

        // Order 5: Delivered (May 2026)
        Order o5 = Order.builder()
                .user(savedCustomer)
                .shippingAddress("456 Oak Avenue, Chicago, IL")
                .paymentMethod("Credit Card")
                .status(Order.Status.DELIVERED)
                .createdAt(now.minusMonths(1))
                .build();
        o5.getItems().add(OrderItem.builder().order(o5).product(savedProducts.get(11)).quantity(1).price(savedProducts.get(11).getPrice()).build()); // Yoga mat
        o5.getItems().add(OrderItem.builder().order(o5).product(savedProducts.get(13)).quantity(3).price(savedProducts.get(13).getPrice()).build()); // Face Serum
        o5.setTotalAmount(savedProducts.get(11).getPrice().add(savedProducts.get(13).getPrice().multiply(BigDecimal.valueOf(3))));
        orderRepository.save(o5);

        // Order 6: Processing (Current Month)
        Order o6 = Order.builder()
                .user(savedCustomer2)
                .shippingAddress("789 Pine Road, Seattle, WA")
                .paymentMethod("Credit Card")
                .status(Order.Status.PROCESSING)
                .createdAt(now.minusDays(5))
                .build();
        o6.getItems().add(OrderItem.builder().order(o6).product(savedProducts.get(4)).quantity(1).price(savedProducts.get(4).getPrice()).build()); // Sneakers
        o6.getItems().add(OrderItem.builder().order(o6).product(savedProducts.get(10)).quantity(2).price(savedProducts.get(10).getPrice()).build()); // Planter
        o6.setTotalAmount(savedProducts.get(4).getPrice().add(savedProducts.get(10).getPrice().multiply(BigDecimal.valueOf(2))));
        orderRepository.save(o6);

        // Order 7: Shipped (Current Month)
        Order o7 = Order.builder()
                .user(savedCustomer)
                .shippingAddress("456 Oak Avenue, Chicago, IL")
                .paymentMethod("PayPal")
                .status(Order.Status.SHIPPED)
                .createdAt(now.minusDays(2))
                .build();
        o7.getItems().add(OrderItem.builder().order(o7).product(savedProducts.get(2)).quantity(1).price(savedProducts.get(2).getPrice()).build()); // Headphones
        o7.setTotalAmount(savedProducts.get(2).getPrice());
        orderRepository.save(o7);

        // Order 8: Pending (Current Month)
        Order o8 = Order.builder()
                .user(savedCustomer2)
                .shippingAddress("789 Pine Road, Seattle, WA")
                .paymentMethod("Credit Card")
                .status(Order.Status.PENDING)
                .createdAt(now.minusHours(4))
                .build();
        o8.getItems().add(OrderItem.builder().order(o8).product(savedProducts.get(9)).quantity(1).price(savedProducts.get(9).getPrice()).build()); // Vase Set
        o8.getItems().add(OrderItem.builder().order(o8).product(savedProducts.get(12)).quantity(1).price(savedProducts.get(12).getPrice()).build()); // Dumbbells
        o8.setTotalAmount(savedProducts.get(9).getPrice().add(savedProducts.get(12).getPrice()));
        orderRepository.save(o8);
    }
}
