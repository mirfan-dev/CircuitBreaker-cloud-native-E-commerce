package com.axlero.order_service.repository;

import com.axlero.order_service.entity.OrderItem;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface OrderItemRepository extends JpaRepository<OrderItem,String> {


    List<OrderItem> findByOrder_OrderId(String orderId);
}
