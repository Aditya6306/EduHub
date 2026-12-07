package com.learnify_backend.dto;

import lombok.*;

import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class CourseDetailsResponse {

    private CourseDetailsDto courseDetails;

    private String totalDuration;

    private List<Long> completedVideos;

    public CourseDetailsResponse(
            CourseDetailsDto courseDetails,
            String totalDuration) {
        this(courseDetails, totalDuration, List.of());
    }
}