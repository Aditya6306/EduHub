package com.learnify_backend.controller;

import com.learnify_backend.repository.CourseRepository;
import com.learnify_backend.exception.ResourceNotFoundException;
import org.springframework.web.bind.annotation.*;
import org.springframework.transaction.annotation.Transactional;
import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/course")
public class CourseEnrollmentInfoController {
    private final CourseRepository courseRepository;
    public record CourseAvailability(Long id, String status) {}

    @GetMapping("/{id}/enrollment-info")
    @Transactional(readOnly = true)
    public CourseAvailability enrollmentInfo(@PathVariable Long id) {
        var course = courseRepository.findById(id)
                .filter(c -> "Published".equals(c.getStatus()))
                .orElseThrow(() -> new ResourceNotFoundException("Course not found or unavailable"));
        return new CourseAvailability(course.getId(), course.getStatus());
    }
}
