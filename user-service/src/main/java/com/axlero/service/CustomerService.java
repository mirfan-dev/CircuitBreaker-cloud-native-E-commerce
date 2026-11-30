package com.axlero.service;



import com.axlero.dto.CustomerRequestDto;
import com.axlero.dto.CustomerResponseDto;
import com.axlero.dto.LoginRequestDto;
import com.axlero.dto.LoginResponseDto;
import org.springframework.data.domain.Page;

import java.util.List;

public interface CustomerService {
    CustomerResponseDto createCustomer(CustomerRequestDto request);
    LoginResponseDto login(LoginRequestDto dto);
    CustomerResponseDto getCustomerById(String  id);
    //get all users
    Page<CustomerResponseDto> getAllCustomer(int pageNumber, int pageSize, String sortBy, String sortDir);
    CustomerResponseDto updateCustomer(String id, CustomerRequestDto request);
    void deleteCustomer(String id);
    //search user
    List<CustomerResponseDto> searchCustomer(String keyword);

}
