package com.learnify_backend.service.impl;

import com.learnify_backend.dto.CatalogPageDataDto;
import com.learnify_backend.dto.CatalogPageResponseDto;
import com.learnify_backend.dto.CategoryDto;
import com.learnify_backend.entity.Category;
import com.learnify_backend.exception.ResourceNotFoundException;
import com.learnify_backend.repository.CategoryRepository;
import com.learnify_backend.service.CategoryService;
import com.learnify_backend.service.CourseService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@RequiredArgsConstructor
@Service
@Transactional(readOnly = true)
public class CategoryServiceImpl implements CategoryService {
    private final CategoryRepository categoryRepository;
    private final CourseService courseService;

    @Override
    @Transactional
    public CategoryDto createCategory(CategoryDto dto) {
        Category category = new Category();
        category.setName(dto.getCategoryName());
        category.setDescription(dto.getDescription());
        Category savedCategory = categoryRepository.save(category);

        CategoryDto response = toCategoryDto(savedCategory);
        response.setCourses(List.of());
        return response;
    }

    @Override
    public List<CategoryDto> getAllCategory() {
        return categoryRepository.findAll().stream()
                .map(this::toCategoryWithCourses)
                .toList();
    }

    @Override
    public CategoryDto getCategoryWithCourses(Long categoryId) {
        Category category = categoryRepository.findById(categoryId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Category not found with ID: " + categoryId));
        return toCategoryWithCourses(category);
    }

    @Override
    public CategoryDto getDifferentCategory(Long categoryId) {
        Category category = categoryRepository.findAll().stream()
                .filter(candidate -> !candidate.getId().equals(categoryId))
                .findFirst()
                .orElseThrow(() -> new ResourceNotFoundException("No different category found"));
        return toCategoryWithCourses(category);
    }

    @Override
    public CatalogPageResponseDto getCatalogPageData(Long categoryId) {
        CategoryDto selectedCategory = getCategoryWithCourses(categoryId);

        CategoryDto differentCategory = categoryRepository.findAll().stream()
                .filter(candidate -> !candidate.getId().equals(categoryId))
                .findFirst()
                .map(this::toCategoryWithCourses)
                .orElse(null);

        CatalogPageDataDto data = new CatalogPageDataDto(
                selectedCategory, differentCategory, null);
        return new CatalogPageResponseDto(true, data);
    }

    private CategoryDto toCategoryWithCourses(Category category) {
        CategoryDto dto = toCategoryDto(category);
        // Reuse the course service's published-course filter and safe lecture DTO mapping.
        dto.setCourses(courseService.getCoursesByCategory(category.getId()));
        return dto;
    }

    private CategoryDto toCategoryDto(Category category) {
        CategoryDto dto = new CategoryDto();
        dto.setCategoryId(category.getId());
        dto.setCategoryName(category.getName());
        dto.setDescription(category.getDescription());
        return dto;
    }
}
