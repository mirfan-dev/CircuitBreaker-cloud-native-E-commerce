package com.axlero.controller;

import com.axlero.dto.ProductRequestDto;
import com.axlero.dto.ProductResponseDto;
import com.axlero.service.ProductService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Paths;
import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping("api/products")
public class ProductController {

    private final ProductService productService;


    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ProductResponseDto create(@Valid @RequestBody ProductRequestDto dto) {
        return productService.createProduct(dto);
    }

    @PutMapping("/{id}")
    public ProductResponseDto update(@PathVariable String id,
                                     @Valid @RequestBody ProductRequestDto dto) {
        return productService.updateProduct(id, dto);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable String id) {
        productService.deleteProduct(id);
    }

    @GetMapping("/{id}")
    public ProductResponseDto get(@PathVariable String id) {
        return productService.getProductById(id);
    }

    @GetMapping
    public Page<ProductResponseDto> getAll(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "addedDate") String sortBy,
            @RequestParam(defaultValue = "asc") String sortDir) {
        return productService.getAllProduct(page, size, sortBy, sortDir);
    }

    @GetMapping("/search")
    public List<ProductResponseDto> search(
            @RequestParam String keyword) {
        return productService.searchProduct(keyword);
    }

    @GetMapping("/filter")
    public Page<ProductResponseDto> filter(
            @RequestParam(required = false) String categoryId,
            @RequestParam(required = false) Double minPrice,
            @RequestParam(required = false) Double maxPrice,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return productService.filterProducts(categoryId, minPrice, maxPrice, page, size);
    }


    @PostMapping(value = "/upload-image/{productId}")
    public ResponseEntity<ProductResponseDto> uploadImage(
            @PathVariable("productId") String productId,
            @RequestParam("file") MultipartFile file) throws IOException {

        ProductResponseDto response = productService.uploadImage(productId, file);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}/banner")
    public ResponseEntity<Resource> serveFile(@PathVariable String id) throws IOException {

        Resource resource = productService.serveFile(id);

        String contentType = Files.probeContentType(Paths.get(resource.getURI()));
        MediaType mediaType = (contentType != null)
                ? MediaType.parseMediaType(contentType)
                : MediaType.APPLICATION_OCTET_STREAM;

        return ResponseEntity.ok()
                .contentType(mediaType)
                .body(resource);
    }


    @GetMapping("/live")
    public ResponseEntity<Page<ProductResponseDto>> getAllLive(
            @RequestParam(value = "pageNumber", defaultValue = "0", required = false) int pageNumber,
            @RequestParam(value = "pageSize", defaultValue = "10", required = false) int pageSize,
            @RequestParam(value = "sortBy", defaultValue = "title", required = false) String sortBy,
            @RequestParam(value = "sortDir", defaultValue = "asc", required = false) String sortDir

    ) {
        Page<ProductResponseDto> pageableResponse = productService.getAllLive(pageNumber, pageSize, sortBy, sortDir);
        return new ResponseEntity<>(pageableResponse, HttpStatus.OK);
    }
}
