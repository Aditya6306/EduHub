package com.learnify_backend.controller;

import com.learnify_backend.dto.CourseRequestDto;
import com.learnify_backend.dto.CourseResponseDto;
import com.learnify_backend.exception.GlobalExceptionHandler;
import com.learnify_backend.exception.ResourceNotFoundException;
import com.learnify_backend.service.CourseService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@ExtendWith(MockitoExtension.class)
class CourseControllerTest {

    private MockMvc mockMvc;

    @Mock
    private CourseService courseService;

    @InjectMocks
    private CourseController courseController;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.standaloneSetup(courseController)
                .setControllerAdvice(new GlobalExceptionHandler())
                .build();
    }

    @Test
    @DisplayName("POST /api/course/createCourse creates a course and returns 201")
    void createCourse_validRequest_returnsCreated() throws Exception {
        CourseResponseDto created = new CourseResponseDto(
                1L,
                "Spring Boot Basics",
                "Learn REST APIs and Spring Data JPA step by step.",
                "Build production-ready REST services",
                0.0,
                1L,
                "Java & Spring Boot",
                List.of(),
                "Draft",
                "https://example.com/thumb.png"
        );

        when(courseService.createCourse(any(CourseRequestDto.class))).thenReturn(created);

        MockMultipartFile thumbnail = new MockMultipartFile(
                "thumbnailImage",
                "thumb.png",
                "image/png",
                "image-bytes".getBytes()
        );

        mockMvc.perform(multipart("/api/course/createCourse")
                        .file(thumbnail)
                        .param("courseName", "Spring Boot Basics")
                        .param("courseDescription", "Learn REST APIs and Spring Data JPA step by step.")
                        .param("whatYouWillLearn", "Build production-ready REST services")
                        .param("price", "0")
                        .param("categoryId", "1"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(1))
                .andExpect(jsonPath("$.courseName").value("Spring Boot Basics"))
                .andExpect(jsonPath("$.status").value("Draft"));
    }

    @Test
    @DisplayName("POST /api/course/createCourse returns 400 when required fields or price are invalid")
    void createCourse_invalidInput_returnsBadRequest() throws Exception {
        mockMvc.perform(multipart("/api/course/createCourse")
                        .param("courseName", "AB")
                        .param("price", "-50"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.message").value("Validation failed"))
                .andExpect(jsonPath("$.errors.courseName").exists())
                .andExpect(jsonPath("$.errors.price").exists())
                .andExpect(jsonPath("$.errors.thumbnailImage").exists());

        verifyNoInteractions(courseService);
    }

    @Test
    @DisplayName("GET /api/course returns 200 and list of published courses")
    void getAllCourses_returnsCourseList() throws Exception {
        CourseResponseDto course = new CourseResponseDto(
                1L,
                "Spring Boot Basics",
                "Learn REST APIs and Spring Data JPA step by step.",
                "Build production-ready REST services",
                0.0,
                1L,
                "Java & Spring Boot",
                List.of(),
                "Published",
                "https://example.com/thumb.png"
        );

        when(courseService.getAllCourses()).thenReturn(List.of(course));

        mockMvc.perform(get("/api/course"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value(1))
                .andExpect(jsonPath("$[0].courseName").value("Spring Boot Basics"));
    }

    @Test
    @DisplayName("GET /api/course/{id} returns 200 when found and 404 when missing")
    void getCourseById_foundAndNotFound() throws Exception {
        CourseResponseDto course = new CourseResponseDto(
                2L,
                "React Fundamentals",
                "Components, hooks, and routing in React.",
                "Build modern SPAs with React",
                499.0,
                2L,
                "Web Development",
                List.of(),
                "Published",
                "https://example.com/react.png"
        );

        when(courseService.getCourseById(2L)).thenReturn(course);
        when(courseService.getCourseById(99L))
                .thenThrow(new ResourceNotFoundException("Course not found"));

        mockMvc.perform(get("/api/course/2"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(2))
                .andExpect(jsonPath("$.courseName").value("React Fundamentals"));

        mockMvc.perform(get("/api/course/99"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.message").value("Course not found"));
    }
}
