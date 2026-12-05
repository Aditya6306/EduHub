package com.learnify_backend.service;

import com.learnify_backend.dto.CourseProgressDto;
import com.learnify_backend.entity.Course;
import com.learnify_backend.entity.CourseProgress;
import com.learnify_backend.entity.Role;
import com.learnify_backend.entity.Section;
import com.learnify_backend.entity.SubSection;
import com.learnify_backend.entity.User;
import com.learnify_backend.exception.BadRequestException;
import com.learnify_backend.repository.CourseProgressRepository;
import com.learnify_backend.repository.CourseRepository;
import com.learnify_backend.repository.SubSectionRepository;
import com.learnify_backend.repository.UserRepository;
import com.learnify_backend.service.impl.CourseProgressServiceImpl;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class CourseProgressServiceImplTest {

    @Mock
    private CourseProgressRepository courseProgressRepository;

    @Mock
    private CourseRepository courseRepository;

    @Mock
    private SubSectionRepository subSectionRepository;

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private CourseProgressServiceImpl courseProgressService;

    private User student;
    private Course course;
    private SubSection lectureOne;
    private SubSection lectureTwo;

    @BeforeEach
    void setUp() {
        Role studentRole = new Role();
        studentRole.setId(1L);
        studentRole.setRoleName("STUDENT");

        student = new User();
        student.setId(10L);
        student.setEmail("student@example.com");
        student.setRole(studentRole);

        course = new Course();
        course.setId(1L);
        course.setStatus("Published");

        Section section = new Section();
        section.setId(5L);
        section.setCourse(course);

        lectureOne = new SubSection();
        lectureOne.setId(100L);
        lectureOne.setTitle("Introduction");
        lectureOne.setSection(section);

        lectureTwo = new SubSection();
        lectureTwo.setId(101L);
        lectureTwo.setTitle("Deep Dive");
        lectureTwo.setSection(section);

        section.setSubSections(List.of(lectureOne, lectureTwo));
        course.setSections(List.of(section));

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
    @DisplayName("markLectureCompleted creates progress and marks lecture as completed")
    void markLectureCompleted_newProgress_savesAndReturnsUpdatedDto() {
        when(userRepository.findByEmail(student.getEmail())).thenReturn(Optional.of(student));
        when(courseRepository.findByIdForUpdate(1L)).thenReturn(Optional.of(course));
        when(courseRepository.existsByIdAndStudentsEnrolled_Id(1L, student.getId())).thenReturn(true);
        when(subSectionRepository.findById(100L)).thenReturn(Optional.of(lectureOne));
        when(courseProgressRepository.findByUser_IdAndCourse_Id(student.getId(), 1L))
                .thenReturn(Optional.empty());
        when(courseProgressRepository.save(any(CourseProgress.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        CourseProgressDto result = courseProgressService.markLectureCompleted(1L, 100L);

        assertEquals(1L, result.getCourseId());
        assertEquals(2, result.getTotalLectures());
        assertEquals(1, result.getCompletedLectures());
        assertEquals(50.0, result.getProgressPercentage());
        assertFalse(result.isCourseCompleted());
        assertEquals(List.of(100L), result.getCompletedLectureIds());
        verify(courseProgressRepository).save(any(CourseProgress.class));
    }

    @Test
    @DisplayName("markLectureCompleted is idempotent when lecture is already completed")
    void markLectureCompleted_alreadyCompleted_doesNotDuplicate() {
        CourseProgress existing = CourseProgress.builder()
                .id(50L)
                .user(student)
                .course(course)
                .completedVideos(new ArrayList<>(List.of(lectureOne)))
                .build();

        when(userRepository.findByEmail(student.getEmail())).thenReturn(Optional.of(student));
        when(courseRepository.findByIdForUpdate(1L)).thenReturn(Optional.of(course));
        when(courseRepository.existsByIdAndStudentsEnrolled_Id(1L, student.getId())).thenReturn(true);
        when(subSectionRepository.findById(100L)).thenReturn(Optional.of(lectureOne));
        when(courseProgressRepository.findByUser_IdAndCourse_Id(student.getId(), 1L))
                .thenReturn(Optional.of(existing));

        CourseProgressDto result = courseProgressService.markLectureCompleted(1L, 100L);

        assertEquals(1, result.getCompletedLectures());
        assertEquals(List.of(100L), result.getCompletedLectureIds());
        verify(courseProgressRepository, never()).save(any(CourseProgress.class));
    }

    @Test
    @DisplayName("markLectureCompleted marks courseCompleted true when final lecture completes")
    void markLectureCompleted_finalLecture_marksCourseCompleted() {
        CourseProgress existing = CourseProgress.builder()
                .id(50L)
                .user(student)
                .course(course)
                .completedVideos(new ArrayList<>(List.of(lectureOne)))
                .build();

        when(userRepository.findByEmail(student.getEmail())).thenReturn(Optional.of(student));
        when(courseRepository.findByIdForUpdate(1L)).thenReturn(Optional.of(course));
        when(courseRepository.existsByIdAndStudentsEnrolled_Id(1L, student.getId())).thenReturn(true);
        when(subSectionRepository.findById(101L)).thenReturn(Optional.of(lectureTwo));
        when(courseProgressRepository.findByUser_IdAndCourse_Id(student.getId(), 1L))
                .thenReturn(Optional.of(existing));
        when(courseProgressRepository.save(existing)).thenReturn(existing);

        CourseProgressDto result = courseProgressService.markLectureCompleted(1L, 101L);

        assertEquals(2, result.getCompletedLectures());
        assertEquals(100.0, result.getProgressPercentage());
        assertTrue(result.isCourseCompleted());
        assertEquals(List.of(100L, 101L), result.getCompletedLectureIds());
        verify(courseProgressRepository).save(existing);
    }

    @Test
    @DisplayName("markLectureCompleted throws AccessDeniedException when student is not enrolled")
    void markLectureCompleted_notEnrolled_throwsAccessDenied() {
        when(userRepository.findByEmail(student.getEmail())).thenReturn(Optional.of(student));
        when(courseRepository.findByIdForUpdate(1L)).thenReturn(Optional.of(course));
        when(courseRepository.existsByIdAndStudentsEnrolled_Id(1L, student.getId())).thenReturn(false);

        AccessDeniedException ex = assertThrows(
                AccessDeniedException.class,
                () -> courseProgressService.markLectureCompleted(1L, 100L)
        );

        assertEquals("You must enroll in this course first", ex.getMessage());
        verify(courseProgressRepository, never()).save(any(CourseProgress.class));
    }

    @Test
    @DisplayName("markLectureCompleted throws BadRequestException when lecture belongs to another course")
    void markLectureCompleted_lectureInOtherCourse_throwsBadRequest() {
        Course otherCourse = new Course();
        otherCourse.setId(99L);
        Section otherSection = new Section();
        otherSection.setId(8L);
        otherSection.setCourse(otherCourse);
        SubSection foreignLecture = new SubSection();
        foreignLecture.setId(200L);
        foreignLecture.setSection(otherSection);

        when(userRepository.findByEmail(student.getEmail())).thenReturn(Optional.of(student));
        when(courseRepository.findByIdForUpdate(1L)).thenReturn(Optional.of(course));
        when(courseRepository.existsByIdAndStudentsEnrolled_Id(1L, student.getId())).thenReturn(true);
        when(subSectionRepository.findById(200L)).thenReturn(Optional.of(foreignLecture));

        BadRequestException ex = assertThrows(
                BadRequestException.class,
                () -> courseProgressService.markLectureCompleted(1L, 200L)
        );

        assertEquals("This lecture does not belong to the specified course", ex.getMessage());
        verify(courseProgressRepository, never()).save(any(CourseProgress.class));
    }

    @Test
    @DisplayName("markLectureIncomplete removes completed lecture and updates percentage")
    void markLectureIncomplete_existingLecture_removesAndSaves() {
        CourseProgress existing = CourseProgress.builder()
                .id(50L)
                .user(student)
                .course(course)
                .completedVideos(new ArrayList<>(List.of(lectureOne, lectureTwo)))
                .build();

        when(userRepository.findByEmail(student.getEmail())).thenReturn(Optional.of(student));
        when(courseRepository.findByIdForUpdate(1L)).thenReturn(Optional.of(course));
        when(courseRepository.existsByIdAndStudentsEnrolled_Id(1L, student.getId())).thenReturn(true);
        when(subSectionRepository.findById(100L)).thenReturn(Optional.of(lectureOne));
        when(courseProgressRepository.findByUser_IdAndCourse_Id(student.getId(), 1L))
                .thenReturn(Optional.of(existing));
        when(courseProgressRepository.save(existing)).thenReturn(existing);

        CourseProgressDto result = courseProgressService.markLectureIncomplete(1L, 100L);

        assertEquals(1, result.getCompletedLectures());
        assertEquals(50.0, result.getProgressPercentage());
        assertFalse(result.isCourseCompleted());
        assertEquals(List.of(101L), result.getCompletedLectureIds());
        verify(courseProgressRepository).save(existing);
    }

    @Test
    @DisplayName("getCourseProgress returns saved completed lecture IDs for enrolled student")
    void getCourseProgress_enrolledStudent_returnsProgressDto() {
        CourseProgress existing = CourseProgress.builder()
                .id(50L)
                .user(student)
                .course(course)
                .completedVideos(new ArrayList<>(List.of(lectureOne)))
                .build();

        when(userRepository.findByEmail(student.getEmail())).thenReturn(Optional.of(student));
        when(courseRepository.findById(1L)).thenReturn(Optional.of(course));
        when(courseRepository.existsByIdAndStudentsEnrolled_Id(1L, student.getId())).thenReturn(true);
        when(courseProgressRepository.findByUser_IdAndCourse_Id(student.getId(), 1L))
                .thenReturn(Optional.of(existing));

        CourseProgressDto result = courseProgressService.getCourseProgress(1L);

        assertEquals(1L, result.getCourseId());
        assertEquals(2, result.getTotalLectures());
        assertEquals(1, result.getCompletedLectures());
        assertEquals(50.0, result.getProgressPercentage());
        assertEquals(List.of(100L), result.getCompletedLectureIds());
    }
}
