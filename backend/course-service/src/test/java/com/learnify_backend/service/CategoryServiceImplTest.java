package com.learnify_backend.service;

import com.learnify_backend.dto.CategoryDto;
import com.learnify_backend.dto.CourseResponseDto;
import com.learnify_backend.entity.Category;
import com.learnify_backend.exception.ResourceNotFoundException;
import com.learnify_backend.repository.CategoryRepository;
import com.learnify_backend.service.impl.CategoryServiceImpl;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class CategoryServiceImplTest {
    @Mock
    private CategoryRepository categoryRepository;
    @Mock
    private CourseService courseService;
    @InjectMocks
    private CategoryServiceImpl categoryService;

    @Test
    void getAllCategoryReturnsIdsNamesAndPublishedCourseDtos() {
        Category category = Category.builder()
                .id(1L).name("Web Development").description("Build websites").build();
        Category emptyCategory = Category.builder().id(2L).name("Java").build();

        CourseResponseDto course = new CourseResponseDto();
        course.setId(10L);
        course.setStatus("Published");

        when(categoryRepository.findAll()).thenReturn(List.of(category, emptyCategory));
        when(courseService.getCoursesByCategory(1L)).thenReturn(List.of(course));
        when(courseService.getCoursesByCategory(2L)).thenReturn(List.of());

        List<CategoryDto> result = categoryService.getAllCategory();

        assertEquals(2, result.size());
        assertEquals(1L, result.get(0).getCategoryId());
        assertEquals("Web Development", result.get(0).getCategoryName());
        assertEquals("Build websites", result.get(0).getDescription());
        assertEquals(List.of(course), result.get(0).getCourses());
        assertTrue(result.get(1).getCourses().isEmpty());
    }

    @Test
    void getAllCategoryReturnsEmptyListWhenNoCategoriesExist() {
        when(categoryRepository.findAll()).thenReturn(List.of());
        assertTrue(categoryService.getAllCategory().isEmpty());
        verifyNoInteractions(courseService);
    }

    @Test
    void createCategoryReturnsSavedIdAndName() {
        CategoryDto request = new CategoryDto(null, "Java", "Core Java", null);
        when(categoryRepository.save(any(Category.class))).thenAnswer(invocation -> {
            Category category = invocation.getArgument(0);
            category.setId(3L);
            return category;
        });

        CategoryDto result = categoryService.createCategory(request);
        assertEquals(3L, result.getCategoryId());
        assertEquals("Java", result.getCategoryName());
        assertEquals("Core Java", result.getDescription());
        assertTrue(result.getCourses().isEmpty());
        verifyNoInteractions(courseService);
    }

    @Test
    void missingCategoryRaisesNotFound() {
        when(categoryRepository.findById(99L)).thenReturn(Optional.empty());
        assertThrows(ResourceNotFoundException.class,
                () -> categoryService.getCategoryWithCourses(99L));
        verifyNoInteractions(courseService);
    }

    @Test
    void catalogCanLoadWithOnlyOneCategory() {
        Category category = Category.builder().id(1L).name("Java").build();
        when(categoryRepository.findById(1L)).thenReturn(Optional.of(category));
        when(categoryRepository.findAll()).thenReturn(List.of(category));
        when(courseService.getCoursesByCategory(1L)).thenReturn(List.of());

        assertDoesNotThrow(() -> categoryService.getCatalogPageData(1L));
    }
}
