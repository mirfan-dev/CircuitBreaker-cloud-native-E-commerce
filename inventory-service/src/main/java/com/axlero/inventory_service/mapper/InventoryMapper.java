package com.axlero.inventory_service.mapper;


import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.Named;

@Mapper(componentModel = "spring")
public interface InventoryMapper {




    @Named("toInStock")
    default boolean toInStock(Integer quantity) {
        return quantity != null && quantity > 0;
    }
}