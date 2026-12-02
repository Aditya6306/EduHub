import { useEffect, useState } from "react"
import { useSelector } from "react-redux"
import { RxCross2 } from "react-icons/rx"
import { FaStar } from "react-icons/fa"
import { toast } from "react-hot-toast"

import { apiConnector } from "../../../services/apiconnector"

const BASE_URL =
  process.env.REACT_APP_BASE_URL ||
  "http://localhost:8080/api"

export default function CourseReviewModal({ setReviewModal }) {
  const { user } = useSelector((state) => state.profile)
  const { token } = useSelector((state) => state.auth)

  const { courseEntireData } = useSelector(
    (state) => state.viewCourse
  )

  const courseId = courseEntireData?.id

  const [rating, setRating] = useState(0)
  const [hoverRating, setHoverRating] = useState(0)
  const [review, setReview] = useState("")
  const [existingReview, setExistingReview] = useState(null)

  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [loadError, setLoadError] = useState("")
  const [confirmDelete, setConfirmDelete] = useState(false)

  const reviewUrl =
    `${BASE_URL}/student/reviews/${courseId}`

  // Fetch student's existing review
  useEffect(() => {
    let active = true

    const fetchMyReview = async () => {
      setLoading(true)
      setLoadError("")
      setExistingReview(null)
      setRating(0)
      setReview("")

      if (!courseId || !token) {
        setLoadError("Course or login details are unavailable.")
        setLoading(false)
        return
      }

      try {
        const response = await apiConnector(
          "GET",
          `${reviewUrl}/my-review`,
          null,
          {
            Authorization: `Bearer ${token}`,
          }
        )

        if (!active) return

        const data = response.data

        setExistingReview(data)
        setRating(data.rating)
        setReview(data.review || "")
      } catch (error) {
        if (!active) return

        if (error.response?.status !== 404) {
          setLoadError(
            error.response?.data?.message ||
              "Unable to load your review"
          )
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    fetchMyReview()

    return () => {
      active = false
    }
  }, [courseId, token, reviewUrl])

  // Create or update review
  const handleSubmit = async (event) => {
    event.preventDefault()

    if (submitting || loading || loadError) return

    if (rating < 1 || rating > 5) {
      toast.error("Please select a rating")
      return
    }

    if (!review.trim()) {
      toast.error("Please write your review")
      return
    }

    if (review.trim().length > 2000) {
      toast.error("Review cannot exceed 2000 characters")
      return
    }

    setSubmitting(true)

    const toastId = toast.loading(
      existingReview
        ? "Updating review..."
        : "Submitting review..."
    )

    try {
      await apiConnector(
        existingReview ? "PUT" : "POST",
        reviewUrl,
        {
          rating,
          review: review.trim(),
        },
        {
          Authorization: `Bearer ${token}`,
        }
      )

      toast.success(
        existingReview
          ? "Review updated successfully"
          : "Review submitted successfully"
      )

      setReviewModal(false)
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Unable to save review"
      )
    } finally {
      setSubmitting(false)
      toast.dismiss(toastId)
    }
  }

  // Delete existing review
  const handleDelete = async () => {
    if (submitting || !existingReview) return

    setSubmitting(true)

    const toastId = toast.loading("Deleting review...")

    try {
      await apiConnector(
        "DELETE",
        reviewUrl,
        null,
        {
          Authorization: `Bearer ${token}`,
        }
      )

      toast.success("Review deleted successfully")
      setReviewModal(false)
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Unable to delete review"
      )
    } finally {
      setSubmitting(false)
      toast.dismiss(toastId)
    }
  }

  const closeModal = () => {
    if (!submitting) {
      setReviewModal(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-[1000] flex items-center
                 justify-center overflow-y-auto bg-black/60
                 p-3 backdrop-blur-sm sm:p-6"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="review-modal-title"
        className="max-h-[90vh] w-full max-w-[600px]
                   overflow-y-auto rounded-xl border
                   border-richblack-600 bg-richblack-800
                   shadow-xl"
      >
        {/* Header */}
        <div
          className="flex items-center justify-between
                     gap-3 rounded-t-xl bg-richblack-700
                     p-4 sm:p-5"
        >
          <h2
            id="review-modal-title"
            className="text-lg font-semibold
                       text-richblack-5 sm:text-xl"
          >
            {existingReview ? "Edit Review" : "Add Review"}
          </h2>

          <button
            type="button"
            onClick={closeModal}
            disabled={submitting}
            aria-label="Close review modal"
            className="rounded-md p-2 text-richblack-5
                       hover:bg-richblack-600"
          >
            <RxCross2 size={24} />
          </button>
        </div>

        {/* Modal body */}
        <div className="p-4 sm:p-6">
          {loading ? (
            <div className="py-12 text-center text-richblack-100">
              Loading your review...
            </div>
          ) : loadError ? (
            <div className="py-8 text-center">
              <p className="text-pink-200">{loadError}</p>

              <button
                type="button"
                onClick={closeModal}
                className="mt-5 rounded-md bg-richblack-600
                           px-5 py-3 text-richblack-5"
              >
                Close
              </button>
            </div>
          ) : (
            <>
              {/* Student information */}
              <div className="flex items-center gap-3 sm:gap-4">
                {user?.image ? (
                  <img
                    src={user.image}
                    alt="Your profile"
                    className="h-12 w-12 shrink-0 rounded-full
                               object-cover sm:h-14 sm:w-14"
                  />
                ) : (
                  <div
                    className="flex h-12 w-12 shrink-0
                               items-center justify-center
                               rounded-full bg-richblack-600
                               text-xl text-richblack-5"
                  >
                    {user?.firstName?.charAt(0) || "U"}
                  </div>
                )}

                <div className="min-w-0">
                  <p
                    className="break-words font-semibold
                               text-richblack-5"
                  >
                    {user?.firstName} {user?.lastName}
                  </p>

                  <p className="text-sm text-richblack-300">
                    Posting publicly
                  </p>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="mt-6">
                {/* Star rating */}
                <p className="text-center text-richblack-100">
                  How would you rate this course?
                </p>

                <div
                  className="my-4 flex flex-wrap items-center
                             justify-center gap-1 sm:gap-3"
                  onMouseLeave={() => setHoverRating(0)}
                >
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      disabled={submitting}
                      aria-label={`Rate ${star} out of 5`}
                      aria-pressed={rating === star}
                      onClick={() => setRating(star)}
                      onMouseEnter={() => setHoverRating(star)}
                      className="p-2 transition-transform
                                 hover:scale-110"
                    >
                      <FaStar
                        className={`text-2xl sm:text-3xl ${
                          star <= (hoverRating || rating)
                            ? "text-yellow-50"
                            : "text-richblack-500"
                        }`}
                      />
                    </button>
                  ))}
                </div>

                <p className="mb-5 text-center text-sm text-richblack-300">
                  {rating > 0
                    ? `${rating} out of 5 stars`
                    : "Select your rating"}
                </p>

                {/* Review text */}
                <label
                  htmlFor="course-review"
                  className="mb-2 block text-sm
                             font-medium text-richblack-5"
                >
                  Share your experience
                  <span className="ml-1 text-pink-200">*</span>
                </label>

                <textarea
                  id="course-review"
                  value={review}
                  onChange={(event) =>
                    setReview(event.target.value)
                  }
                  disabled={submitting}
                  maxLength={2000}
                  required
                  placeholder="What did you like about this course?"
                  className="form-style min-h-[130px] w-full
                             resize-y rounded-lg p-3"
                />

                <p className="mt-1 text-right text-xs text-richblack-300">
                  {review.length}/2000
                </p>

                {/* Action buttons */}
                <div
                  className="mt-6 flex flex-col-reverse
                             gap-3 sm:flex-row sm:flex-wrap
                             sm:justify-end"
                >
                  {existingReview && (
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => setConfirmDelete(true)}
                      className="w-full rounded-md border
                                 border-pink-400 px-4 py-3
                                 font-medium text-pink-200
                                 sm:mr-auto sm:w-auto"
                    >
                      Delete Review
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={closeModal}
                    disabled={submitting}
                    className="w-full rounded-md bg-richblack-600
                               px-5 py-3 font-medium
                               text-richblack-5 sm:w-auto"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full rounded-md bg-yellow-50
                               px-5 py-3 font-semibold
                               text-richblack-900
                               disabled:opacity-50 sm:w-auto"
                  >
                    {submitting
                      ? "Please wait..."
                      : existingReview
                      ? "Update Review"
                      : "Submit Review"}
                  </button>
                </div>
              </form>

              {/* Delete confirmation */}
              {confirmDelete && (
                <div
                  className="mt-5 rounded-lg border
                             border-pink-400 bg-richblack-700 p-4"
                >
                  <p className="font-medium text-richblack-5">
                    Delete your review?
                  </p>

                  <p className="mt-2 text-sm text-richblack-300">
                    Your rating and review will be permanently removed.
                  </p>

                  <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={handleDelete}
                      className="rounded-md bg-pink-600
                                 px-4 py-3 font-medium text-white"
                    >
                      Confirm Delete
                    </button>

                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => setConfirmDelete(false)}
                      className="rounded-md bg-richblack-600
                                 px-4 py-3 text-richblack-5"
                    >
                      Keep Review
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}