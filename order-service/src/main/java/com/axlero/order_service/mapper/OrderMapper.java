
package com.axlero.order_service.mapper;


import com.axlero.order_service.dto.OrderRequestDTO;
import com.axlero.order_service.dto.OrderResponseDTO;
import com.axlero.order_service.entity.Orders;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.ReportingPolicy;
@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface OrderMapper {
    @Mapping(target = "orderId", ignore = true)
    @Mapping(target = "orderDate", ignore = true)
    @Mapping(target = "deliveredDate", ignore = true)
    @Mapping(target = "totalAmount", ignore = true)
    @Mapping(target = "status", ignore = true)
    @Mapping(target = "orderItems", ignore = true)
    Orders toEntity(OrderRequestDTO orderRequest);
    @Mapping(target = "customerResponseDto", ignore = true)
    @Mapping(target = "items", ignore = true)
    OrderResponseDTO toResponse(Orders order);
}
