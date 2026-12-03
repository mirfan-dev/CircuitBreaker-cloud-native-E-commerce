package com.axlero.mapper;

import com.axlero.dto.CategoryRequestDto;
import com.axlero.dto.CategoryResponseDto;
import com.axlero.entity.Category;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.ReportingPolicy;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface CategoryMapper {


    @Mapping(target = "id",       ignore = true)   // server-generated
    Category toEntity(CategoryRequestDto dto);


    CategoryResponseDto toResponseDto(Category entity);
}