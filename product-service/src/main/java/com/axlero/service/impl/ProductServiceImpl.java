package com.axlero.service.impl;

import com.axlero.dto.ProductRequestDto;
import com.axlero.dto.ProductResponseDto;
import com.axlero.entity.Category;
import com.axlero.entity.Product;
import com.axlero.exception.ResourceNotFoundException;
import com.axlero.mapper.ProductMapper;
import com.axlero.payload.FileData;
import com.axlero.repository.CategoryRepository;
import com.axlero.repository.ProductRepository;
import com.axlero.service.FileService;
import com.axlero.service.ProductService;

import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;

import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.Date;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ProductServiceImpl implements ProductService {

    private final ProductRepository productRepository;
    private final ProductMapper productMapper;
    private final FileService fileService;
    private final CategoryRepository categoryRepository;

    @Value("${app.file.banner-path}")
    private String bannerFolderPath;

    //  CREATE
    @Override
    @Transactional
    public ProductResponseDto createProduct(ProductRequestDto dto) {


        Product product = productMapper.toEntity(dto);
        product.setId(UUID.randomUUID().toString());
        product.setAddedDate(new Date());

        Product saved = productRepository.save(product);
        return productMapper.toResponseDto(saved);
    }

    //  UPDATE
    @Override
    @Transactional
    public ProductResponseDto updateProduct(String id, ProductRequestDto dto) {



        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found: " + id));

        Category category = null;
        if(dto.getCategoryId() != null){
            category = new Category();
            category.setId(dto.getCategoryId());
            product.setCategory(category);
        }

        // Update product details
        product.setTitle(dto.getTitle());
        product.setDescription(dto.getDescription());
        product.setPrice(dto.getPrice());
        product.setDiscountPercentage(dto.getDiscountPercentage());

        // Update stock details
        product.setStockQuantity(dto.getStockQuantity());
        product.setInStock(dto.getInStock());

        // Update live status
        product.setLive(dto.isLive());


        Product saved = productRepository.save(product);
        return productMapper.toResponseDto(saved);
    }

    // ------------------------------------------------------------------ DELETE
    @Override
    @Transactional
    public void deleteProduct(String id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found: " + id));
        productRepository.delete(product);
    }

    // ------------------------------------------------------------------ GET ONE
    @Override
    public ProductResponseDto getProductById(String id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found: " + id));

        return productMapper.toResponseDto(product);
    }

    @Override
    @Transactional
    public ProductResponseDto createWithCategory(ProductRequestDto productDto, String categoryId) {
        Category category = categoryRepository.findById(categoryId).orElseThrow(() -> new ResourceNotFoundException("Category not found !!"));
        Product product =productMapper.toEntity(productDto);

        //product id
        String productId = UUID.randomUUID().toString();
        product.setId(productId);
        //added
        product.setCategory(category);
        Product saveProduct = productRepository.save(product);
        return productMapper.toResponseDto(saveProduct);
    }

    //  GET ALL
    @Override
    public Page<ProductResponseDto> getAllProduct(int page, int size, String sortBy, String sortDir) {
        Sort sort = sortDir.equalsIgnoreCase("asc")? Sort.by(sortBy).ascending(): Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);
        return productRepository.findAll(pageable)
                .map(productMapper::toResponseDto);
    }

    // SEARCH
    @Override
    public List<ProductResponseDto> searchProduct(String keyword) {
        return productRepository.searchProduct(keyword)
                .stream().map(product -> productMapper.toResponseDto(product))
                .toList();
    }

    // ------------------------------------------------------------------ FILTER
    @Override
    public Page<ProductResponseDto> filterProducts(String categoryId,
                                                   Double minPrice,
                                                   Double maxPrice,
                                                   int page,
                                                   int size) {
        Pageable pageable = PageRequest.of(page, size);

        // Delegate to the null-safe advanceFilter query.
        return productRepository.advanceFilter(null, categoryId, minPrice, maxPrice, pageable)
                .map(productMapper::toResponseDto);
    }





    @Override
    @Transactional
    public ProductResponseDto uploadImage(String productId, MultipartFile file) throws IOException {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found: " +productId));
        String fileName=file.getOriginalFilename();

        String fileExtension=fileName.substring(fileName.lastIndexOf("."));

        String newFileName=new Date().getTime()+fileExtension;

        FileData fileData=fileService.uploadFile(file, bannerFolderPath + newFileName);

        product.setImageUrl(bannerFolderPath + fileData.fileName());
        productRepository.save(product);

        return productMapper.toResponseDto(product);
    }

    @Override
    public Resource serveFile(String id) throws IOException {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found: " +id));

        if (product.getImageUrl()== null || product.getImageUrl().isBlank()) {
            throw new ResourceNotFoundException("Product has no image");
        }

        Path filePath = Paths.get(product.getImageUrl());

        Resource resource = new UrlResource(( filePath).toUri());

        if (resource.exists()) {
            return resource;
        } else {
            throw new ResourceNotFoundException("File Not found");
        }
    }



    @Override
    public Page<ProductResponseDto> getAllOfCategory(String categoryId, int pageNumber, int pageSize, String sortBy, String sortDir) {
        Category category = categoryRepository.findById(categoryId).orElseThrow(() -> new ResourceNotFoundException("Category of given id not found !!"));
        Sort sort = (sortDir.equalsIgnoreCase("desc")) ? (Sort.by(sortBy).descending()) : (Sort.by(sortBy).ascending());
        Pageable pageable = PageRequest.of(pageNumber, pageSize, sort);
        Page<Product> page = productRepository.findByCategory(category, pageable);
        return page.map(product ->
                productMapper.toResponseDto(product));
    }

    @Override
    public Page<ProductResponseDto> getAllLive(int pageNumber, int pageSize, String sortBy, String sortDir) {
        Sort sort = (sortDir.equalsIgnoreCase("desc")) ? (Sort.by(sortBy).descending()) : (Sort.by(sortBy).ascending());
        Pageable pageable = PageRequest.of(pageNumber, pageSize, sort);
        Page<Product> page = productRepository.findByLiveTrue(pageable);
        return page.map(product ->
                productMapper.toResponseDto(product));
    }

    @Override
    public ProductResponseDto updateCategory(String productId, String categoryId) {
        Product product = productRepository.findById(productId).orElseThrow(() -> new ResourceNotFoundException("Product of given id not found !!"));
        Category category = categoryRepository.findById(categoryId).orElseThrow(() -> new ResourceNotFoundException("Category of given id not found !!"));
        product.setCategory(category);
        Product savedProduct = productRepository.save(product);
        return productMapper.toResponseDto(savedProduct);
    }




}