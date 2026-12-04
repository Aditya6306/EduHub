package com.learnify_backend.controller;

import com.learnify_backend.dto.EnrolledCourseDto;
import com.learnify_backend.exception.BadRequestException;
import com.learnify_backend.exception.GlobalExceptionHandler;
import com.learnify_backend.service.StudentCourseService;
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
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@ExtendWith(MockitoExtension.class)
class StudentCourseControllerTest {

    private MockMvc mockMvc;

    @Mock
    private StudentCourseService studentCourseService;

    @InjectMocks
    private StudentCourseController studentCourseController;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.standaloneSetup(studentCourseController)
                .setControllerAdvice(new GlobalExceptionHandler())
                .build();
    }

    @Test
    @DisplayName("POST /api/student/enrollFreeCourse/{courseId} enrolls student and returns 200")
    void enrollFreeCourse_success_returnsOk() throws Exception {
        when(studentCourseService.enrollFreeCourse(1L))
                .thenReturn("Successfully enrolled in the free course");

        mockMvc.perform(post("/api/student/enrollFreeCourse/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.courseId").value(1))
                .andExpect(jsonPath("$.message").value("Successfully enrolled in the free course"));
    }

    @Test
    @DisplayName("POST /api/student/enrollFreeCourse/{courseId} returns 400 for paid course")
    void enrollFreeCourse_paidCourse_returnsBadRequest() throws Exception {
        when(studentCourseService.enrollFreeCourse(5L))
                .thenThrow(new BadRequestException("This is a paid course. Please complete payment"));

        mockMvc.perform(post("/api/student/enrollFreeCourse/5"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.message").value("This is a paid course. Please complete payment"));
    }

    @Test
    @DisplayName("GET /api/student/enrolledCourses returns student's enrolled courses")
    void getEnrolledCourses_returnsList() throws Exception {
        EnrolledCourseDto enrolled = new EnrolledCourseDto(
                1L,
                "Spring Boot Basics",
                "Learn REST APIs",
                "https://example.com/thumb.png",
                "Jane Doe",
                "Published",
                4,
                1200,
                1,
                25.0,
                false
        );

        when(studentCourseService.getEnrolledCourses()).thenReturn(List.of(enrolled));

        mockMvc.perform(get("/api/student/enrolledCourses"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value(1))
                .andExpect(jsonPath("$[0].courseName").value("Spring Boot Basics"))
                .andExpect(jsonPath("$[0].progressPercentage").value(25.0));
    }

    @Test
    @DisplayName("GET /api/student/isEnrolled/{courseId} returns enrollment boolean")
    void checkEnrollment_returnsStatus() throws Exception {
        when(studentCourseService.isEnrolled(1L)).thenReturn(true);

        mockMvc.perform(get("/api/student/isEnrolled/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.courseId").value(1))
                .andExpect(jsonPath("$.enrolled").value(true));
    }
}
