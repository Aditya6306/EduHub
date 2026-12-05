package com.learnify_backend.controller;

import com.learnify_backend.dto.CourseProgressDto;
import com.learnify_backend.exception.BadRequestException;
import com.learnify_backend.exception.GlobalExceptionHandler;
import com.learnify_backend.service.CourseProgressService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.util.List;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@ExtendWith(MockitoExtension.class)
class CourseProgressControllerTest {

    private MockMvc mockMvc;

    @Mock
    private CourseProgressService courseProgressService;

    @InjectMocks
    private CourseProgressController courseProgressController;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.standaloneSetup(courseProgressController)
                .setControllerAdvice(new GlobalExceptionHandler())
                .build();
    }

    @Test
    @DisplayName("PUT /api/student/progress/{courseId}/lecture/{lectureId}/complete updates progress")
    void markLectureCompleted_returnsUpdatedProgress() throws Exception {
        CourseProgressDto progress = new CourseProgressDto(1L, 4, 1, 25.0, false, List.of(10L));
        when(courseProgressService.markLectureCompleted(1L, 10L)).thenReturn(progress);

        mockMvc.perform(put("/api/student/progress/1/lecture/10/complete"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.courseId").value(1))
                .andExpect(jsonPath("$.completedLectures").value(1))
                .andExpect(jsonPath("$.progressPercentage").value(25.0))
                .andExpect(jsonPath("$.completedLectureIds[0]").value(10));
    }

    @Test
    @DisplayName("PUT /api/student/progress/{courseId}/lecture/{lectureId}/incomplete updates progress")
    void markLectureIncomplete_returnsUpdatedProgress() throws Exception {
        CourseProgressDto progress = new CourseProgressDto(1L, 4, 0, 0.0, false, List.of());
        when(courseProgressService.markLectureIncomplete(1L, 10L)).thenReturn(progress);

        mockMvc.perform(put("/api/student/progress/1/lecture/10/incomplete"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.courseId").value(1))
                .andExpect(jsonPath("$.completedLectures").value(0))
                .andExpect(jsonPath("$.progressPercentage").value(0.0));
    }

    @Test
    @DisplayName("GET /api/student/progress/{courseId} returns progress summary")
    void getCourseProgress_validCourse_returnsProgress() throws Exception {
        CourseProgressDto progress = new CourseProgressDto(1L, 4, 2, 50.0, false, List.of(10L, 11L));
        when(courseProgressService.getCourseProgress(1L)).thenReturn(progress);

        mockMvc.perform(get("/api/student/progress/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.courseId").value(1))
                .andExpect(jsonPath("$.completedLectures").value(2))
                .andExpect(jsonPath("$.progressPercentage").value(50.0));
    }

    @Test
    @DisplayName("GET /api/student/progress/{courseId} returns 400 for invalid course ID")
    void getCourseProgress_invalidCourse_returnsBadRequest() throws Exception {
        when(courseProgressService.getCourseProgress(0L))
                .thenThrow(new BadRequestException("A valid Course ID is required"));

        mockMvc.perform(get("/api/student/progress/0"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.message").value("A valid Course ID is required"));
    }
}
