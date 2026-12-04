
import { apiConnector } from "../apiconnector"
import { studentEndpoints } from "../apis"

const {
    ENROLL_FREE_COURSE_API,
    CHECK_ENROLLMENT_API,
    GET_ENROLLED_COURSES_API,
} = studentEndpoints


// =====================================================
// ENROLL IN FREE COURSE
// =====================================================

export const enrollFreeCourse = async (courseId, token) => {

    const response = await apiConnector(
        "POST",
        `${ENROLL_FREE_COURSE_API}/${courseId}`,
        null,
        {
            Authorization: `Bearer ${token}`,
        }
    )

    if (
        response.status !== 200 ||
        response.data?.success !== true
    ) {
        throw new Error(
            response.data?.message ||
            "Could not enroll in course"
        )
    }

    return response.data
}


// =====================================================
// CHECK ENROLLMENT STATUS
// =====================================================

export const checkCourseEnrollment = async (
    courseId,
    token
) => {

    const response = await apiConnector(
        "GET",
        `${CHECK_ENROLLMENT_API}/${courseId}`,
        null,
        {
            Authorization: `Bearer ${token}`,
        }
    )

    if (typeof response.data?.enrolled !== "boolean") {

        throw new Error(
            "Invalid enrollment response"
        )
    }

    return response.data.enrolled
}


// =====================================================
// GET ALL ENROLLED COURSES
// =====================================================

export const fetchEnrolledCourses = async (token) => {

    const response = await apiConnector(
        "GET",
        GET_ENROLLED_COURSES_API,
        null,
        {
            Authorization: `Bearer ${token}`,
        }
    )

    if (!Array.isArray(response.data)) {

        throw new Error(
            "Invalid enrolled courses response"
        )
    }

    return response.data
}
