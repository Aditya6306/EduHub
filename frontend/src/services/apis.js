const BASE_URL =
  process.env.REACT_APP_BASE_URL ||
  "http://localhost:8080/api"

// AUTH ENDPOINTS
export const endpoints = {
  SENDOTP_API: BASE_URL + "/auth/send-otp",
  SIGNUP_API: BASE_URL + "/auth/register",
  LOGIN_API: BASE_URL + "/auth/login",
  RESETPASSTOKEN_API: BASE_URL + "/auth/reset-password-token",
  RESETPASSWORD_API: BASE_URL + "/auth/reset-password",
}

// PROFILE ENDPOINTS
export const profileEndpoints = {
  GET_USER_DETAILS_API:
    BASE_URL + "/profile/getUserDetails",

  GET_USER_ENROLLED_COURSES_API:
    BASE_URL + "/student/enrolledCourses",

  GET_INSTRUCTOR_DATA_API:
    BASE_URL + "/user/instructorDetails",
}

// STUDENT ENDPOINTS
export const studentEndpoints = {
  ENROLL_FREE_COURSE_API:
    BASE_URL + "/student/enrollFreeCourse",

  GET_ENROLLED_COURSES_API:
    BASE_URL + "/student/enrolledCourses",

  CHECK_ENROLLMENT_API:
    BASE_URL + "/student/isEnrolled",

  COURSE_PROGRESS_API:
    BASE_URL + "/student/progress",

  COURSE_REVIEWS_API:
    BASE_URL + "/student/reviews",

  COURSE_PAYMENT_API:
    BASE_URL + "/payment/capturePayment",

  COURSE_VERIFY_API:
    BASE_URL + "/payment/verifyPayment",

  SEND_PAYMENT_SUCCESS_EMAIL_API:
    BASE_URL + "/payment/sendPaymentSuccessEmail",
}

// COURSE ENDPOINTS
export const courseEndpoints = {
  SEARCH_COURSES_API: BASE_URL + "/course/search",
  GET_ALL_COURSE_API:
    BASE_URL + "/course",

  COURSE_DETAILS_API:
    BASE_URL + "/course/getCourseDetails",

  EDIT_COURSE_API:
    BASE_URL + "/course/editCourse",

  COURSE_CATEGORIES_API:
    BASE_URL + "/course/showAllCategories",

  CREATE_COURSE_API:
    BASE_URL + "/course/createCourse",

  CREATE_SECTION_API:
    BASE_URL + "/course/section/addSection",

  CREATE_SUBSECTION_API:
    BASE_URL + "/course/subsection/addSubSection",

  UPDATE_SECTION_API:
    BASE_URL + "/course/section",

  UPDATE_SUBSECTION_API:
    BASE_URL + "/course/subsection",

  GET_ALL_INSTRUCTOR_COURSES_API:
    BASE_URL + "/course/getInstructorCourses",

  DELETE_SECTION_API:
    BASE_URL + "/course/section",

  DELETE_SUBSECTION_API:
    BASE_URL + "/course/subsection",

  DELETE_COURSE_API:
    BASE_URL + "/course/deleteCourse",

  GET_FULL_COURSE_DETAILS_AUTHENTICATED:
    BASE_URL + "/course/getFullCourseDetails",

  LECTURE_COMPLETION_API:
    BASE_URL + "/student/progress",

  CREATE_RATING_API:
    BASE_URL + "/course/createRating",

  LECTURE_PLAYBACK_API:
    BASE_URL + "/course/subsection",
}

// RATINGS AND REVIEWS
export const ratingsEndpoints = {
  REVIEWS_DETAILS_API:
    BASE_URL + "/course/getReviews",

  STUDENT_REVIEWS_API:
    BASE_URL + "/student/reviews",
}

// CATEGORIES
export const categories = {
  CATEGORIES_API:
    BASE_URL + "/course/showAllCategories",
}

// CATALOG PAGE
export const catalogData = {
  CATALOGPAGEDATA_API:
    BASE_URL + "/course/catalog",
}

// CONTACT US
export const contactusEndpoint = {
  CONTACT_US_API:
    BASE_URL + "/reach/contact",
}

// SETTINGS
export const settingsEndpoints = {
  UPDATE_DISPLAY_PICTURE_API:
    BASE_URL + "/profile/updateDisplayPicture",

  UPDATE_PROFILE_API:
    BASE_URL + "/profile/updateProfile",

  CHANGE_PASSWORD_API:
    BASE_URL + "/auth/changePassword",

  DELETE_PROFILE_API:
    BASE_URL + "/profile/deleteProfile",
}