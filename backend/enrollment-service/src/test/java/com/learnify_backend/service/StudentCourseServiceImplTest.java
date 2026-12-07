package com.learnify_backend.service;

import com.learnify_backend.entity.Course;
import com.learnify_backend.entity.Role;
import com.learnify_backend.entity.User;
import com.learnify_backend.exception.BadRequestException;
import com.learnify_backend.repository.CourseProgressRepository;
import com.learnify_backend.repository.CourseRepository;
import com.learnify_backend.repository.UserRepository;
import com.learnify_backend.service.impl.StudentCourseServiceImpl;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class StudentCourseServiceImplTest {

    @Mock
    private CourseRepository courseRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private CourseProgressRepository courseProgressRepository;

    @Mock
    private com.learnify_backend.client.CourseVerificationClient courseVerificationClient;

    @InjectMocks
    private StudentCourseServiceImpl studentCourseService;

    private User student;

    @BeforeEach
    void setUp() {
        Role studentRole = new Role();
        studentRole.setId(1L);
        studentRole.setRoleName("STUDENT");

        student = new User();
        student.setId(10L);
        student.setFirstName("Aarav");
        student.setLastName("Sharma");
        student.setEmail("student@example.com");
        student.setRole(studentRole);

        UsernamePasswordAuthenticationToken auth = new UsernamePasswordAuthenticationToken(
                student.getEmail(),
                null,
                List.of(new SimpleGrantedAuthority("STUDENT"))
        );
        SecurityContextHolder.getContext().setAuthentication(auth);
    }

    @AfterEach
    void tearDown() {
        SecurityContextHolder.clearContext();
    }

    @Test
    @DisplayName("enrollFreeCourse adds student and saves published free course")
    void enrollFreeCourse_publishedFreeCourse_enrollsStudent() {
        Course course = new Course();
        course.setId(1L);
        course.setStatus("Published");
        course.setPrice(0.0);
        course.setStudentsEnrolled(new ArrayList<>());

        when(userRepository.findByEmail(student.getEmail())).thenReturn(Optional.of(student));
        when(courseRepository.findByIdForUpdate(1L)).thenReturn(Optional.of(course));

        String result = studentCourseService.enrollFreeCourse(1L);

        assertEquals("Successfully enrolled in the free course", result);
        assertEquals(1, course.getStudentsEnrolled().size());
        assertEquals(student.getId(), course.getStudentsEnrolled().get(0).getId());
        verify(courseVerificationClient).verifyPublishedCourse(1L);
        verify(courseRepository).save(course);
    }

    @Test
    @DisplayName("enrollFreeCourse throws BadRequestException for paid courses")
    void enrollFreeCourse_paidCourse_throwsBadRequest() {
        Course paidCourse = new Course();
        paidCourse.setId(2L);
        paidCourse.setStatus("Published");
        paidCourse.setPrice(499.0);
        paidCourse.setStudentsEnrolled(new ArrayList<>());

        when(userRepository.findByEmail(student.getEmail())).thenReturn(Optional.of(student));
        when(courseRepository.findByIdForUpdate(2L)).thenReturn(Optional.of(paidCourse));

        BadRequestException ex = assertThrows(
                BadRequestException.class,
                () -> studentCourseService.enrollFreeCourse(2L)
        );

        assertEquals("This is a paid course. Please complete payment", ex.getMessage());
        verify(courseRepository, never()).save(paidCourse);
    }

    @Test
    void enrollmentDoesNotWriteWhenCourseServiceIsUnavailable() {
        Course course = new Course();
        course.setId(1L);
        course.setStatus("Published");
        course.setPrice(0.0);
        course.setStudentsEnrolled(new ArrayList<>());
        when(userRepository.findByEmail(student.getEmail())).thenReturn(Optional.of(student));
        when(courseRepository.findByIdForUpdate(1L)).thenReturn(Optional.of(course));
        org.mockito.Mockito.doThrow(new org.springframework.web.server.ResponseStatusException(
                org.springframework.http.HttpStatus.SERVICE_UNAVAILABLE))
                .when(courseVerificationClient).verifyPublishedCourse(1L);
        assertThrows(org.springframework.web.server.ResponseStatusException.class,
                () -> studentCourseService.enrollFreeCourse(1L));
        assertTrue(course.getStudentsEnrolled().isEmpty());
        verify(courseRepository, never()).save(course);
    }

    @Test
    @DisplayName("isEnrolled returns true when student is already enrolled")
    void isEnrolled_enrolledStudent_returnsTrue() {
        when(userRepository.findByEmail(student.getEmail())).thenReturn(Optional.of(student));
        when(courseRepository.existsById(1L)).thenReturn(true);
        when(courseRepository.existsByIdAndStudentsEnrolled_Id(1L, student.getId())).thenReturn(true);

        assertTrue(studentCourseService.isEnrolled(1L));
    }
}
