
import { useEffect, useRef, useState } from "react"
import { FiUpload } from "react-icons/fi"
import { useDispatch, useSelector } from "react-redux"
import { toast } from "../../../../utils/toast"

import {
  updateDisplayPicture,
} from "../../../../services/operations/SettingsAPI"


const MAX_IMAGE_SIZE = 5 * 1024 * 1024

const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/gif",
]


export default function ChangeProfilePicture() {

  const { token } = useSelector((state) => state.auth)

  const { user } = useSelector((state) => state.profile)

  const dispatch = useDispatch()

  const fileInputRef = useRef(null)


  const [loading, setLoading] = useState(false)

  const [imageFile, setImageFile] = useState(null)

  const [previewSource, setPreviewSource] = useState(null)

  const [error, setError] = useState("")


  // Generate image preview

  useEffect(() => {

    if (!imageFile) {

      setPreviewSource(null)

      return
    }

    const previewUrl = URL.createObjectURL(imageFile)

    setPreviewSource(previewUrl)

    return () => {

      URL.revokeObjectURL(previewUrl)
    }

  }, [imageFile])


  // Open file selection dialog

  const handleClick = () => {

    fileInputRef.current?.click()
  }


  // Validate selected image

  const handleFileChange = (event) => {

    const file = event.target.files?.[0]

    if (!file) return

    setError("")

    setImageFile(null)

    if (!ALLOWED_TYPES.includes(file.type)) {

      setError("Only JPEG, PNG and GIF images are allowed")

      event.target.value = ""

      return
    }

    if (file.size === 0) {

      setError("Selected image is empty")

      event.target.value = ""

      return
    }

    if (file.size > MAX_IMAGE_SIZE) {

      setError("Profile picture cannot exceed 5 MB")

      event.target.value = ""

      return
    }

    setImageFile(file)

    event.target.value = ""
  }


  // Cancel image selection

  const handleCancel = () => {

    setImageFile(null)

    setError("")

    if (fileInputRef.current) {

      fileInputRef.current.value = ""
    }
  }


  // Upload selected image

  const handleFileUpload = async () => {

    if (loading) return

    if (!token) {

      toast.error("Please login to continue")

      return
    }

    if (!imageFile) {

      setError("Please select a profile picture")

      return
    }

    setLoading(true)

    setError("")

    try {

      const formData = new FormData()

      formData.append(
        "displayPicture",
        imageFile
      )

      await dispatch(
        updateDisplayPicture(token, formData)
      )

      handleCancel()

    } catch (error) {

      setError(
        error?.response?.data?.errors?.displayPicture ||
        error?.response?.data?.message ||
        error.message ||
        "Could not upload profile picture"
      )

    } finally {

      setLoading(false)
    }
  }


  return (

    <div className="rounded-md border-[1px] border-richblack-700 bg-richblack-800 p-8 px-12 text-richblack-5">

      <div className="flex flex-wrap items-center gap-x-4 gap-y-4">

        <img
          src={previewSource || user?.image}
          alt={`Profile of ${user?.firstName || "user"}`}
          className="aspect-square w-[78px] rounded-full object-cover"
        />

        <div className="space-y-2">

          <p>Change Profile Picture</p>

          <p className="text-xs text-richblack-300">
            JPEG, PNG or GIF. Maximum size: 5 MB.
          </p>


          <div className="flex flex-wrap gap-3">

            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              className="hidden"
              accept="image/jpeg,image/png,image/gif"
              disabled={loading}
            />

            <button
              type="button"
              onClick={handleClick}
              disabled={loading}
              className="rounded-md bg-richblack-700 py-2 px-5 font-semibold text-richblack-50 disabled:opacity-50"
            >
              Select
            </button>

            <button
              type="button"
              onClick={handleFileUpload}
              disabled={loading || !imageFile}
              className="flex items-center gap-2 rounded-md bg-yellow-50 py-2 px-5 font-semibold text-richblack-900 disabled:opacity-50"
            >

              {loading ? "Uploading..." : "Upload"}

              {!loading && <FiUpload />}

            </button>

            {imageFile && (

              <button
                type="button"
                onClick={handleCancel}
                disabled={loading}
                className="rounded-md bg-richblack-700 py-2 px-5"
              >
                Cancel
              </button>

            )}

          </div>


          {imageFile && (

            <p className="text-xs text-richblack-300">

              Selected: {imageFile.name}

              {" — "}

              {(imageFile.size / 1024 / 1024).toFixed(2)} MB

            </p>

          )}


          {error && (

            <p className="text-xs text-yellow-100">
              {error}
            </p>

          )}

        </div>

      </div>

    </div>
  )
}
