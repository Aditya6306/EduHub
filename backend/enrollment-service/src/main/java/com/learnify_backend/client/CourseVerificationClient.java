package com.learnify_backend.client;

import java.net.http.HttpClient;
import java.time.Duration;
import com.learnify_backend.exception.ResourceNotFoundException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.server.ResponseStatusException;

@Component
public class CourseVerificationClient {
    private final RestClient client;

    public CourseVerificationClient(@Value("${services.course.url}") String baseUrl) {
        var factory = new JdkClientHttpRequestFactory(HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(3)).build());
        factory.setReadTimeout(Duration.ofSeconds(5));
        client = RestClient.builder().baseUrl(baseUrl).requestFactory(factory).build();
    }

    public record CourseAvailability(Long id, String status) {}

    public void verifyPublishedCourse(Long courseId) {
        try {
            var course = client.get().uri("/api/course/{id}/enrollment-info", courseId)
                    .retrieve().body(CourseAvailability.class);
            if (course == null || !courseId.equals(course.id()) || !"Published".equals(course.status())) {
                throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Invalid course service response");
            }
        } catch (HttpClientErrorException.NotFound ex) {
            throw new ResourceNotFoundException("Course not found or unavailable");
        } catch (RestClientException ex) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Course service unavailable", ex);
        }
    }
}
