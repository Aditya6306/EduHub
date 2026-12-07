package com.learnify_backend.service.impl;

import java.net.http.HttpClient;
import java.time.Duration;
import java.util.List;
import com.learnify_backend.dto.EnrolledCourseDto;
import com.learnify_backend.service.StudentCourseService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpStatus;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;
import org.springframework.web.server.ResponseStatusException;

@Service
public class RemoteStudentCourseService implements StudentCourseService {
    private final RestClient client;

    public RemoteStudentCourseService(@Value("${services.enrollment.url:http://localhost:8083}") String baseUrl) {
        var factory = new JdkClientHttpRequestFactory(HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(3)).build());
        factory.setReadTimeout(Duration.ofSeconds(15));
        client = RestClient.builder().baseUrl(baseUrl).requestFactory(factory).build();
    }

    private String authorization() {
        var attributes = RequestContextHolder.getRequestAttributes();
        if (attributes instanceof ServletRequestAttributes request) {
            String header = request.getRequest().getHeader("Authorization");
            if (header != null && header.startsWith("Bearer ")) return header;
        }
        throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Bearer authentication required");
    }

    private ResponseStatusException unavailable(ResourceAccessException ex) {
        return new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Enrollment service unavailable", ex);
    }

    public record EnrollResponse(boolean success, Long courseId, String message) {}
    public record EnrollmentStatus(Long courseId, boolean enrolled) {}

    @Override
    public String enrollFreeCourse(Long courseId) {
        try {
            var result = client.post().uri("/api/student/enrollFreeCourse/{id}", courseId)
                    .header("Authorization", authorization()).retrieve().body(EnrollResponse.class);
            if (result == null || !result.success()) throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Invalid enrollment response");
            return result.message();
        } catch (ResourceAccessException ex) { throw unavailable(ex); }
    }

    @Override
    public List<EnrolledCourseDto> getEnrolledCourses() {
        try {
            var result = client.get().uri("/api/student/enrolledCourses")
                    .header("Authorization", authorization()).retrieve()
                    .body(new ParameterizedTypeReference<List<EnrolledCourseDto>>() {});
            if (result == null) throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Invalid enrollment response");
            return result;
        } catch (ResourceAccessException ex) { throw unavailable(ex); }
    }

    @Override
    public boolean isEnrolled(Long courseId) {
        try {
            var result = client.get().uri("/api/student/isEnrolled/{id}", courseId)
                    .header("Authorization", authorization()).retrieve().body(EnrollmentStatus.class);
            if (result == null) throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Invalid enrollment response");
            return result.enrolled();
        } catch (ResourceAccessException ex) { throw unavailable(ex); }
    }
}
