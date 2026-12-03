import { toast } from "react-hot-toast"

import { updateCompletedLectures } from "../../slices/viewCourseSlice"
// import { setLoading } from "../../slices/profileSlice";
import { apiConnector } from "../apiconnector"
import { courseEndpoints } from "../apis"

const {
  COURSE_DETAILS_API,
  COURSE_CATEGORIES_API,
  GET_ALL_COURSE_API,
  CREATE_COURSE_API,
  EDIT_COURSE_API,
  CREATE_SECTION_API,
  CREATE_SUBSECTION_API,
  UPDATE_SECTION_API,
  UPDATE_SUBSECTION_API,
  DELETE_SECTION_API,
  DELETE_SUBSECTION_API,
  GET_ALL_INSTRUCTOR_COURSES_API,
  DELETE_COURSE_API,
  GET_FULL_COURSE_DETAILS_AUTHENTICATED,
  CREATE_RATING_API,
  LECTURE_COMPLETION_API,
} = courseEndpoints

export const getAllCourses = async () => {
  const toastId = toast.loading("Loading...")
  let result = []
  try {
    const response = await apiConnector("GET", GET_ALL_COURSE_API)
    if (response?.status !== 200) {
      throw new Error("Could Not Fetch Courses")
    }
    result = Array.isArray(response.data)
      ? response.data
      : response?.data?.data ?? []
  } catch (error) {
    console.log("GET_ALL_COURSE_API API ERROR............", error)
    toast.error(error.message)
  }
  toast.dismiss(toastId)
  return result
}

export const fetchCourseDetails = async (courseId, token) => {
  const toastId = toast.loading("Loading...")
  //   dispatch(setLoading(true));
  let result = null
  try {
    const response = await apiConnector("GET", `${COURSE_DETAILS_API}/${courseId}`, null, {
      Authorization: `Bearer ${token}`,
    })
    console.log("COURSE_DETAILS_API API RESPONSE............", response)

    if (response.status != 200) {
      throw new Error(response.data.message)
    }
    result = response.data
  } catch (error) {
    console.log("COURSE_DETAILS_API API ERROR............", error)
    result = error.response.data
    // toast.error(error.response.data.message);
  }
  toast.dismiss(toastId)
  //   dispatch(setLoading(false));
  return result
}

// fetching the available course categories
export const fetchCourseCategories = async () => {
  let result = []
  try {
    const response = await apiConnector("GET", COURSE_CATEGORIES_API)
    console.log("COURSE_CATEGORIES_API API RESPONSE............", response)
    if (response?.status !== 200) {
      throw new Error("Could Not Fetch Course Categories")
    }
    result = response?.data
  } catch (error) {
    console.log("COURSE_CATEGORY_API API ERROR............", error)
    toast.error(error.message)
  }
  return result
}

// add the course details
export const addCourseDetails = async (data, token) => {

  const toastId = toast.loading("Creating course...")

  try {

    const response = await apiConnector(
      "POST",
      CREATE_COURSE_API,
      data,
      {
        Authorization: `Bearer ${token}`,
      }
    )

    if (response.status !== 201) {
      throw new Error("Could not create course")
    }

    toast.success("Course created successfully")

    return response.data

  } finally {

    toast.dismiss(toastId)

  }
}

// edit the course details
export const editCourseDetails = async (data, token) => {

  const toastId = toast.loading("Updating course...")

  try {

    const response = await apiConnector(
      "PUT",
      EDIT_COURSE_API,
      data,
      {
        Authorization: `Bearer ${token}`,
      }
    )

    if (response.status !== 200) {
      throw new Error("Could not update course")
    }

    toast.success("Course updated successfully")

    return response.data

  } finally {

    toast.dismiss(toastId)

  }
}

// create a section
export const createSection = async (data, token) => {

    const toastId = toast.loading("Creating section...")

    try {

        const response = await apiConnector(
            "POST",
            CREATE_SECTION_API,
            data,
            {
                Authorization: `Bearer ${token}`,
            }
        )

        if (response.status !== 201) {
            throw new Error("Could not create section")
        }

        toast.success("Section created successfully")

        return response.data

    } finally {

        toast.dismiss(toastId)

    }
}

// create a subsection
export const createSubSection = async (data, token) => {

    const toastId = toast.loading("Uploading lecture...")

    try {

        const response = await apiConnector(
            "POST",
            CREATE_SUBSECTION_API,
            data,
            {
                Authorization: `Bearer ${token}`,
            }
        )

        if (response.status !== 201) {
            throw new Error("Could not create lecture")
        }

        toast.success("Lecture added successfully")

        return response.data

    } finally {

        toast.dismiss(toastId)

    }
}

// update a section
export const updateSection = async (data, token) => {

    const toastId = toast.loading("Updating section...")

    try {

        const response = await apiConnector(
            "PUT",
            `${UPDATE_SECTION_API}/${data.sectionId}`,
            {
                sectionName: data.sectionName,
            },
            {
                Authorization: `Bearer ${token}`,
            }
        )

        if (response.status !== 200) {
            throw new Error("Could not update section")
        }

        toast.success("Section updated successfully")

        return response.data

    } finally {

        toast.dismiss(toastId)

    }
}

// update a subsection
export const updateSubSection = async (
    subSectionId,
    data,
    token
) => {

    const toastId = toast.loading("Updating lecture...")

    try {

        const response = await apiConnector(
            "PUT",
            `${UPDATE_SUBSECTION_API}/${subSectionId}`,
            data,
            {
                Authorization: `Bearer ${token}`,
            }
        )

        if (response.status !== 200) {
            throw new Error("Could not update lecture")
        }

        toast.success("Lecture updated successfully")

        return response.data

    } finally {

        toast.dismiss(toastId)

    }
}

// delete a section
export const deleteSection = async (data) => {

    const toastId = toast.loading("Deleting section...")

    try {

        const response = await apiConnector(
            "DELETE",
            `${DELETE_SECTION_API}/${data.sectionId}`,
            null,
            {
                Authorization: `Bearer ${data.token}`,
            }
        )

        if (response.status !== 200) {
            throw new Error("Could not delete section")
        }

        toast.success("Section deleted successfully")

        return true

    } finally {

        toast.dismiss(toastId)

    }
}
// delete a subsection
export const deleteSubSection = async (data) => {

    const toastId = toast.loading("Deleting lecture...")

    try {

        const response = await apiConnector(
            "DELETE",
            `${DELETE_SUBSECTION_API}/${data.subSectionId}`,
            null,
            {
                Authorization: `Bearer ${data.token}`,
            }
        )

        if (response.status !== 200) {
            throw new Error("Could not delete lecture")
        }

        toast.success("Lecture deleted successfully")

        return true

    } finally {

        toast.dismiss(toastId)

    }
}

// fetching all courses under a specific instructor
export const fetchInstructorCourses = async (token) => {
  let result = []
  const toastId = toast.loading("Loading...")
  try {
    const response = await apiConnector(
      "GET",
      GET_ALL_INSTRUCTOR_COURSES_API,
      null,
      {
        Authorization: `Bearer ${token}`,
      }
    )
    console.log("INSTRUCTOR COURSES API RESPONSE............", response)
    if (response?.status !== 200) {
      throw new Error("Could Not Fetch Instructor Courses")
    }
    result = response?.data
  } catch (error) {
    console.log("INSTRUCTOR COURSES API ERROR............", error)
    toast.error(error.message)
  }
  toast.dismiss(toastId)
  return result
}

// delete a course
export const deleteCourse = async (id, token) => {
  const toastId = toast.loading("Loading...")
  try {
    const response = await apiConnector("DELETE", DELETE_COURSE_API, { id }, {
      Authorization: `Bearer ${token}`,
    })
    console.log("DELETE COURSE API RESPONSE............", response)
    if (response?.status !== 200) {
      throw new Error("Could Not Delete Course")
    }
    toast.success("Course Deleted")
  } catch (error) {
    console.log("DELETE COURSE API ERROR............", error)
    toast.error(error.message)
  }
  toast.dismiss(toastId)
}

// get full details of a course
export const getFullDetailsOfCourse = async (courseId, token) => {
  const toastId = toast.loading("Loading...")
  //   dispatch(setLoading(true));
  let result = null
  try {
    const response = await apiConnector(
      "POST",
      GET_FULL_COURSE_DETAILS_AUTHENTICATED,
      {
        courseId,
      },
      {
        Authorization: `Bearer ${token}`,
      }
    )
    console.log("COURSE_FULL_DETAILS_API API RESPONSE............", response)

    if (!response.data.success) {
      throw new Error(response.data.message)
    }
    result = response?.data?.data
  } catch (error) {
    console.log("COURSE_FULL_DETAILS_API API ERROR............", error)
    result = error.response.data
    // toast.error(error.response.data.message);
  }
  toast.dismiss(toastId)
  //   dispatch(setLoading(false));
  return result
}

// mark a lecture as complete
export const markLectureAsComplete = async (data, token) => {
  let result = null
  console.log("mark complete data", data)
  const toastId = toast.loading("Loading...")
  try {
    const lectureId = data?.lectureId ?? data?.subsectionId ?? data?.subSectionId
    const response = await apiConnector(
      "PUT",
      `${LECTURE_COMPLETION_API}/${data?.courseId}/lecture/${lectureId}/complete`,
      null,
      {
        Authorization: `Bearer ${token}`,
      }
    )
    console.log(
      "MARK_LECTURE_AS_COMPLETE_API API RESPONSE............",
      response
    )

    if (response?.status !== 200) {
      throw new Error(response?.data?.message || "Could not mark lecture complete")
    }
    toast.success("Lecture Completed")
    result = true
  } catch (error) {
    console.log("MARK_LECTURE_AS_COMPLETE_API API ERROR............", error)
    toast.error(error?.response?.data?.message || error.message)
    result = false
  }
  toast.dismiss(toastId)
  return result
}

// create a rating for course
export const createRating = async (data, token) => {
  const toastId = toast.loading("Loading...")
  let success = false
  try {
    const response = await apiConnector("POST", CREATE_RATING_API, data, {
      Authorization: `Bearer ${token}`,
    })
    console.log("CREATE RATING API RESPONSE............", response)
    if (!response?.data?.success) {
      throw new Error("Could Not Create Rating")
    }
    toast.success("Rating Created")
    success = true
  } catch (error) {
    success = false
    console.log("CREATE RATING API ERROR............", error)
    toast.error(error.message)
  }
  toast.dismiss(toastId)
  return success
}