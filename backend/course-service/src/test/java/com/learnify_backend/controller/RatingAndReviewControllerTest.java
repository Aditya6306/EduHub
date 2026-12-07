package com.learnify_backend.controller;

import com.learnify_backend.dto.RatingAndReviewDto;
import com.learnify_backend.dto.ReviewRequestDto;
import com.learnify_backend.dto.ReviewerDto;
import com.learnify_backend.exception.GlobalExceptionHandler;
import com.learnify_backend.service.RatingAndReviewService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@ExtendWith(MockitoExtension.class)
class RatingAndReviewControllerTest {

    private MockMvc mockMvc;

    @Mock
    private RatingAndReviewService reviewService;

    @InjectMocks
    private RatingAndReviewController reviewController;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.standaloneSetup(reviewController)
                .setControllerAdvice(new GlobalExceptionHandler())
                .build();
    }

    @Test
    @DisplayName("POST /api/student/reviews/{courseId} creates a review and returns 201")
    void createReview_validRequest_returnsCreated() throws Exception {
        ReviewerDto reviewer = new ReviewerDto(10L, "Aarav", "Sharma", null);
        RatingAndReviewDto created = new RatingAndReviewDto(1L, 5, "Very clear course!", reviewer);

        when(reviewService.createReview(eq(1L), any(ReviewRequestDto.class))).thenReturn(created);

        String body = """
                {
                  "rating": 5,
                  "review": "Very clear course!"
                }
                """;

        mockMvc.perform(post("/api/student/reviews/1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.rating").value(5))
                .andExpect(jsonPath("$.review").value("Very clear course!"));
    }

    @Test
    @DisplayName("POST /api/student/reviews/{courseId} returns 400 when rating is out of range or review is blank")
    void createReview_invalidInput_returnsBadRequest() throws Exception {
        String invalidBody = """
                {
                  "rating": 6,
                  "review": ""
                }
                """;

        mockMvc.perform(post("/api/student/reviews/1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(invalidBody))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.errors.rating").exists())
                .andExpect(jsonPath("$.errors.review").exists());

        verifyNoInteractions(reviewService);
    }
}
