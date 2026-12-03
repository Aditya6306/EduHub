import { toast } from "react-hot-toast"

import { setLoading, setUser } from "../../slices/profileSlice"
import { apiConnector } from "../apiconnector"
import { profileEndpoints } from "../apis"
import { logout } from "./authAPI"

const { GET_USER_DETAILS_API, GET_USER_ENROLLED_COURSES_API, GET_INSTRUCTOR_DATA_API } = profileEndpoints


export function getUserDetails(token, navigate) {

  return async (dispatch) => {

    dispatch(setLoading(true))

    try {

      const response = await apiConnector(
        "GET",
        GET_USER_DETAILS_API,
        null,
        {
          Authorization: `Bearer ${token}`,
        }
      )

      if (response.status !== 200) {
        throw new Error("Could not retrieve user details")
      }

      const user = response.data

      const updatedUser = {
        ...user,
        image:
          user.image ||
          `https://api.dicebear.com/5.x/initials/svg?seed=${encodeURIComponent(
            `${user.firstName} ${user.lastName}`
          )}`,
      }

      dispatch(setUser(updatedUser))

      localStorage.setItem(
        "user",
        JSON.stringify(updatedUser)
      )

      return updatedUser

    } catch (error) {

      if (error?.response?.status === 401) {

        dispatch(logout(navigate))

      } else {

        toast.error(
          error?.response?.data?.message ||
          "Could not retrieve user details"
        )
      }

      return null

    } finally {

      dispatch(setLoading(false))
    }
  }
}


export async function getUserEnrolledCourses(token) {
  const toastId = toast.loading("Loading...")
  let result = []
  try {
    console.log("BEFORE Calling BACKEND API FOR ENROLLED COURSES");
    const response = await apiConnector(
      "GET",
      GET_USER_ENROLLED_COURSES_API,
      null,
      {
        Authorization: `Bearer ${token}`,
      }
    )
    console.log("AFTER Calling BACKEND API FOR ENROLLED COURSES");
    // console.log(
    //   "GET_USER_ENROLLED_COURSES_API API RESPONSE............",
    //   response
    // )

    if (response.status !== 200) {
      throw new Error(response.data?.message || "Could Not Get Enrolled Courses")
    }
    result = Array.isArray(response.data)
      ? response.data
      : response.data?.data ?? []
  } catch (error) {
    console.log("GET_USER_ENROLLED_COURSES_API API ERROR............", error)
    toast.error("Could Not Get Enrolled Courses")
  }
  toast.dismiss(toastId)
  return result
}

export async function getInstructorData(token) {
  const toastId = toast.loading("Loading...");
  let result;
  try {
    const response = await apiConnector("GET", GET_INSTRUCTOR_DATA_API, null,
      {
        Authorization: `Bearer ${token}`,
      })

    console.log("GET_INSTRUCTOR_API_RESPONSE", response);
    result = response?.data

  }
  catch (error) {
    console.log("GET_INSTRUCTOR_API ERROR", error);
    toast.error("Could not Get Instructor Data")
  }
  toast.dismiss(toastId);
  return result;
}