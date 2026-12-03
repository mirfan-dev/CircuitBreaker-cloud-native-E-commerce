package com.axlero.inventory_service.dto;




import lombok.*;

@Data @AllArgsConstructor @NoArgsConstructor
public class CustomerResponseDto {
    private String id;
    private String name;
    private String email;
    private String phone;
    private String roles;
}
