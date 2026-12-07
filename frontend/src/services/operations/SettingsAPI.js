
import { toast } from "../../utils/toast"

import { setUser } from "../../slices/profileSlice"
import { apiConnector } from "../apiconnector"
import { settingsEndpoints } from "../apis"
import { logout } from "./authAPI"

const {
  UPDATE_DISPLAY_PICTURE_API,
  UPDATE_PROFILE_API,
  CHANGE_PASSWORD_API,
  DELETE_PROFILE_API,
} = settingsEndpoints


// =============================================
// UPDATE USER STATE AND LOCAL STORAGE
// =============================================

function saveUpdatedUser(dispatch, user) {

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
}


// =============================================
// UPDATE PROFILE PICTURE
// =============================================

export function updateDisplayPicture(token, formData) {

  return async (dispatch) => {

    const toastId = toast.loading("Uploading image...")

    try {

      const response = await apiConnector(
        "PUT",
        UPDATE_DISPLAY_PICTURE_API,
        formData,
        {
          Authorization: `Bearer ${token}`,
        }
      )

      if (response.status !== 200) {
        throw new Error("Could not update profile picture")
      }

      const updatedUser = saveUpdatedUser(
        dispatch,
        response.data
      )

      toast.success("Profile picture updated successfully")

      return updatedUser

    } finally {

      toast.dismiss(toastId)
    }
  }
}


// =============================================
// UPDATE PROFILE INFORMATION
// =============================================

export function updateProfile(token, data) {

  return async (dispatch) => {

    const toastId = toast.loading("Updating profile...")

    try {

      const response = await apiConnector(
        "PUT",
        UPDATE_PROFILE_API,
        data,
        {
          Authorization: `Bearer ${token}`,
        }
      )

      if (response.status !== 200) {
        throw new Error("Could not update profile")
      }

      const updatedUser = saveUpdatedUser(
        dispatch,
        response.data
      )

      toast.success("Profile updated successfully")

      return updatedUser

    } finally {

      toast.dismiss(toastId)
    }
  }
}


// =============================================
// CHANGE PASSWORD
// =============================================

export async function changePassword(token, data) {

  const toastId = toast.loading("Changing password...")

  try {

    const response = await apiConnector(
      "PUT",
      CHANGE_PASSWORD_API,
      data,
      {
        Authorization: `Bearer ${token}`,
      }
    )

    if (response.status !== 200) {
      throw new Error("Could not change password")
    }

    toast.success("Password changed successfully")

    return true

  } finally {

    toast.dismiss(toastId)
  }
}


// =============================================
// DELETE PROFILE - EXISTING IMPLEMENTATION
// =============================================

export function deleteProfile(token, navigate) {

  return async (dispatch) => {

    const toastId = toast.loading("Loading...")

    try {

      const response = await apiConnector(
        "DELETE",
        DELETE_PROFILE_API,
        null,
        {
          Authorization: `Bearer ${token}`,
        }
      )

      if (!response.data.success) {
        throw new Error(response.data.message)
      }

      toast.success("Profile deleted successfully")

      dispatch(logout(navigate))

    } catch (error) {

      toast.error(
        error?.response?.data?.message ||
        "Could not delete profile"
      )

    } finally {

      toast.dismiss(toastId)
    }
  }
}
