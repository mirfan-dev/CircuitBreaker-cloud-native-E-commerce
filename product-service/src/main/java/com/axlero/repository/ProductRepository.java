package com.axlero.repository;

import com.axlero.entity.Category;
import com.axlero.entity.Product;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;


public interface ProductRepository extends JpaRepository<Product,String> {

    Page<Product> findByCategoryId(String categoryId, Pageable pageable);
    Page<Product> findByPriceBetween(Double min, Double max,Pageable pageable);


    @Query("SELECT p FROM Product p WHERE " +
            "LOWER(p.title) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
            "LOWER(p.description) LIKE LOWER(CONCAT('%', :keyword, '%'))")
    List<Product> searchProduct(@Param("keyword") String keyword);



    @Query("SELECT p FROM Product p "+
            "WHERE (:keyword IS NULL OR LOWER(p.title) LIKE LOWER(CONCAT('%', :keyword,'%'))) "+
            "AND (:categoryId IS NULL OR p.category.id= :categoryId) "+
            "AND (p.price BETWEEN :minPrice AND :maxPrice)")
    Page<Product> advanceFilter(
            @Param("keyword") String keyword,
            @Param("categoryId") String categoryId,
            @Param("minPrice") Double minPrice,
            @Param("maxPrice") Double maxPrice,
            Pageable pageable
    );

    Page<Product> findByCategory(Category category, Pageable pageable);

    Page<Product> findByLiveTrue(Pageable pageable);
}
