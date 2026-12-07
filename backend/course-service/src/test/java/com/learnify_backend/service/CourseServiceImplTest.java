package com.learnify_backend.service;

import com.learnify_backend.dto.CourseDetailsResponse;
import com.learnify_backend.entity.Course;
import com.learnify_backend.entity.CourseProgress;
import com.learnify_backend.entity.Section;
import com.learnify_backend.entity.SubSection;
import com.learnify_backend.entity.User;
import com.learnify_backend.repository.CategoryRepository;
import com.learnify_backend.repository.CourseProgressRepository;
import com.learnify_backend.repository.CourseRepository;
import com.learnify_backend.repository.UserRepository;
import com.learnify_backend.service.impl.CourseServiceImpl;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.modelmapper.ModelMapper;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotSame;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class CourseServiceImplTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private CategoryRepository categoryRepository;

    @Mock
    private CourseRepository courseRepository;

    @Mock
    private CourseProgressRepository courseProgressRepository;

    @Mock
    private ModelMapper modelMapper;

    @Mock
    private UploadToCloudinary uploadToCloudinary;

    @InjectMocks
    private CourseServiceImpl courseService;

    @AfterEach
    void tearDown() {
        SecurityContextHolder.clearContext();
    }

    @Test
    @DisplayName("getCourseDetails includes completedVideos for enrolled student")
    void getCourseDetails_enrolledStudent_returnsCompletedVideos() {
        User student = new User();
        student.setId(10L);
        student.setEmail("student@example.com");

        Course course = new Course();
        course.setId(1L);
        course.setCourseName("Spring Boot Basics");
        course.setStatus("Published");
        course.setStudentsEnrolled(List.of(student));

        Section section = new Section();
        section.setId(5L);
        section.setSectionName("Getting Started");
        section.setCourse(course);

        SubSection lectureOne = new SubSection();
        lectureOne.setId(100L);
        lectureOne.setTitle("Intro");
        lectureOne.setDuration(120);
        lectureOne.setOrderIndex(1);
        lectureOne.setSection(section);

        SubSection lectureTwo = new SubSection();
        lectureTwo.setId(101L);
        lectureTwo.setTitle("Setup");
        lectureTwo.setDuration(180);
        lectureTwo.setOrderIndex(2);
        lectureTwo.setSection(section);

        section.setSubSections(List.of(lectureOne, lectureTwo));
        course.setSections(List.of(section));

        CourseProgress progress = CourseProgress.builder()
                .id(50L)
                .user(student)
                .course(course)
                .completedVideos(List.of(lectureTwo, lectureOne))
                .build();

        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken(
                        student.getEmail(),
                        null,
                        List.of(new SimpleGrantedAuthority("STUDENT"))
                )
        );

        when(courseRepository.findById(1L)).thenReturn(Optional.of(course));
        when(userRepository.findByEmail(student.getEmail())).thenReturn(Optional.of(student));
        when(courseProgressRepository.findByUser_IdAndCourse_Id(student.getId(), 1L))
                .thenReturn(Optional.of(progress));

        CourseDetailsResponse response = courseService.getCourseDetails(1L);

        assertEquals(List.of(100L, 101L), response.getCompletedVideos());
        assertEquals("5m 0s", response.getTotalDuration());
    }

    @Test
    @DisplayName("getCourseDetails returns empty completedVideos for guest users")
    void getCourseDetails_guestUser_returnsEmptyCompletedVideos() {
        Course course = new Course();
        course.setId(1L);
        course.setCourseName("Spring Boot Basics");
        course.setStatus("Published");
        course.setSections(List.of());

        when(courseRepository.findById(1L)).thenReturn(Optional.of(course));

        CourseDetailsResponse response = courseService.getCourseDetails(1L);

        assertTrue(response.getCompletedVideos().isEmpty());
        verifyNoInteractions(courseProgressRepository);
    }
    @Test
    void getCourseDetailsCopiesTagsIntoIndependentList() {
        Course course = new Course();
        course.setId(34L);
        course.setStatus("Published");
        List<String> tags = new ArrayList<>(List.of("Java", "Spring Boot"));
        course.setTag(tags);
        when(courseRepository.findById(34L)).thenReturn(Optional.of(course));

        CourseDetailsResponse response = courseService.getCourseDetails(34L);

        assertEquals(List.of("Java", "Spring Boot"), response.getCourseDetails().getTag());
        assertNotSame(tags, response.getCourseDetails().getTag());
        tags.clear();
        assertEquals(List.of("Java", "Spring Boot"), response.getCourseDetails().getTag());
    }

    @Test
    void getCourseDetailsReturnsEmptyTagsWhenMissing() {
        Course course = new Course();
        course.setId(34L);
        course.setStatus("Published");
        when(courseRepository.findById(34L)).thenReturn(Optional.of(course));

        assertTrue(courseService.getCourseDetails(34L).getCourseDetails().getTag().isEmpty());
    }
}
