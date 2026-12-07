
import { useState } from "react"
import { useForm } from "react-hook-form"
import { toast } from "../../../../../utils/toast"
import { RxCross2 } from "react-icons/rx"
import { useDispatch, useSelector } from "react-redux"

import {
    createSubSection,
    updateSubSection,
} from "../../../../../services/operations/courseDetailsAPI"

import { setCourse } from "../../../../../slices/courseSlice"

import IconBtn from "../../../../common/IconBtn"
import Upload from "../Upload"

const backendFieldMap = {
    title: "lectureTitle",
    description: "lectureDesc",
    video: "lectureVideo",
    freePreview: "freePreview",
}

export default function SubSectionModal({
    modalData,
    setModalData,
    add = false,
    view = false,
    edit = false,
}) {
    const {
        register,
        handleSubmit,
        setValue,
        setError,
        watch,
        formState: { errors },
    } = useForm({
        mode: "onChange",

        defaultValues: {
            lectureTitle: modalData?.title || "",
            lectureDesc: modalData?.description || "",
            lectureVideo: modalData?.videoUrl || null,

            // Free preview default value
            freePreview: Boolean(modalData?.freePreview),
        },
    })

    const dispatch = useDispatch()

    const [loading, setLoading] = useState(false)

    const { token } = useSelector(
        (state) => state.auth
    )

    const { course } = useSelector(
        (state) => state.course
    )

    const isFreePreview = watch("freePreview")

    // Handle lecture creation and editing
    const onSubmit = async (data) => {

        if (view || loading) return

        if (!token) {
            toast.error("Please login to continue")
            return
        }

        if (!course?.id) {
            toast.error("Course details not found")
            return
        }

        const title = data.lectureTitle.trim()
        const description = data.lectureDesc.trim()
        const video = data.lectureVideo

        const freePreview = Boolean(data.freePreview)

        const sectionId = edit
            ? modalData.sectionId
            : modalData

        if (!sectionId) {
            toast.error("Section details not found")
            return
        }

        // Validate video before uploading
        if (!edit && !(video instanceof File)) {

            setError("lectureVideo", {
                type: "manual",
                message: "Lecture video is required",
            })

            return
        }

        if (video instanceof File) {

            if (!video.type.startsWith("video/")) {

                setError("lectureVideo", {
                    type: "manual",
                    message: "Please upload a valid video file",
                })

                return
            }

            if (video.size === 0) {

                setError("lectureVideo", {
                    type: "manual",
                    message: "Video file cannot be empty",
                })

                return
            }

            if (video.size > 100 * 1024 * 1024) {

                setError("lectureVideo", {
                    type: "manual",
                    message: "Video size cannot exceed 100 MB",
                })

                return
            }
        }

        const formData = new FormData()

        setLoading(true)

        try {

            let result

            // =====================================
            // EDIT EXISTING LECTURE
            // =====================================

            if (edit) {

                if (!modalData.id) {
                    toast.error("Lecture ID not found")
                    return
                }

                const titleChanged =
                    title !== modalData.title

                const descriptionChanged =
                    description !== modalData.description

                const videoChanged =
                    video instanceof File

                const freePreviewChanged =
                    freePreview !== Boolean(
                        modalData.freePreview
                    )

                // Check whether anything changed
                if (
                    !titleChanged &&
                    !descriptionChanged &&
                    !videoChanged &&
                    !freePreviewChanged
                ) {
                    toast.error("No changes made to the form")
                    return
                }

                if (titleChanged) {
                    formData.append("title", title)
                }

                if (descriptionChanged) {
                    formData.append(
                        "description",
                        description
                    )
                }

                if (videoChanged) {
                    formData.append("video", video)
                }

                // Update free preview status
                if (freePreviewChanged) {
                    formData.append(
                        "freePreview",
                        String(freePreview)
                    )
                }

                result = await updateSubSection(
                    modalData.id,
                    formData,
                    token
                )

            } else {

                // =====================================
                // CREATE NEW LECTURE
                // =====================================

                formData.append("sectionId", sectionId)

                formData.append("title", title)

                formData.append(
                    "description",
                    description
                )

                formData.append("video", video)

                // Send free preview status to backend
                formData.append(
                    "freePreview",
                    String(freePreview)
                )

                result = await createSubSection(
                    formData,
                    token
                )
            }

            // =====================================
            // UPDATE REDUX STORE
            // =====================================

            if (result) {

                const updatedCourseContent =
                    (course.courseContent || []).map(
                        (section) => {

                            if (
                                Number(section.id) !==
                                Number(sectionId)
                            ) {
                                return section
                            }

                            const lectures =
                                section.subSections || []

                            if (edit) {

                                return {
                                    ...section,

                                    subSections: lectures.map(
                                        (lecture) =>
                                            Number(lecture.id) ===
                                                Number(modalData.id)
                                                ? {
                                                    ...lecture,
                                                    ...result,
                                                }
                                                : lecture
                                    ),
                                }
                            }

                            return {
                                ...section,

                                subSections: [
                                    ...lectures,
                                    result,
                                ],
                            }
                        }
                    )

                dispatch(
                    setCourse({
                        ...course,
                        courseContent: updatedCourseContent,
                    })
                )

                setModalData(null)
            }

        } catch (error) {

            const responseData =
                error?.response?.data

            const backendErrors =
                responseData?.errors

            let hasFieldErrors = false

            if (
                backendErrors &&
                typeof backendErrors === "object"
            ) {

                Object.entries(backendErrors).forEach(
                    ([field, message]) => {

                        const frontendField =
                            backendFieldMap[field]

                        if (frontendField) {

                            setError(frontendField, {
                                type: "server",
                                message: String(message),
                            })

                        } else {

                            toast.error(String(message))
                        }

                        hasFieldErrors = true
                    }
                )
            }

            if (!hasFieldErrors) {

                toast.error(
                    responseData?.message ||
                    error?.message ||
                    "Something went wrong"
                )
            }

        } finally {

            setLoading(false)
        }
    }

    return (

        <div className="fixed inset-0 z-[1000] !mt-0 grid h-screen w-screen place-items-center overflow-auto bg-white bg-opacity-10 backdrop-blur-sm">

            <div className="my-5 w-11/12 max-w-[700px] rounded-lg border border-richblack-400 bg-richblack-800">

                {/* Modal Header */}

                <div className="flex items-center justify-between rounded-t-lg bg-richblack-700 p-5">

                    <p className="text-xl font-semibold text-richblack-5">

                        {view
                            ? "Viewing"
                            : edit
                                ? "Editing"
                                : "Adding"}{" "}
                        Lecture

                    </p>

                    <button
                        type="button"
                        disabled={loading}
                        onClick={() => setModalData(null)}
                    >
                        <RxCross2 className="text-2xl text-richblack-5" />
                    </button>

                </div>

                {/* Modal Form */}

                <form
                    noValidate
                    onSubmit={handleSubmit(onSubmit)}
                    className="space-y-6 px-4 py-6 sm:px-8 sm:py-10"
                >

                    {/* Lecture Video */}

                    <Upload
                        name="lectureVideo"
                        label="Lecture Video"
                        register={register}
                        setValue={setValue}
                        errors={errors}
                        video={true}
                        optional={edit || view}
                        disabled={loading || view}
                        viewData={
                            view ? modalData.videoUrl : null
                        }
                        editData={
                            edit ? modalData.videoUrl : null
                        }
                    />

                    {/* Lecture Title */}

                    <div className="flex flex-col space-y-2">

                        <label
                            className="text-sm text-richblack-5"
                            htmlFor="lectureTitle"
                        >
                            Lecture Title{" "}

                            {!view && (
                                <sup className="text-pink-200">
                                    *
                                </sup>
                            )}

                        </label>

                        <input
                            disabled={view || loading}
                            id="lectureTitle"
                            placeholder="Enter Lecture Title"

                            {...register("lectureTitle", {

                                required:
                                    "Lecture title is required",

                                validate: (value) => {

                                    const title = value.trim()

                                    if (!title) {
                                        return "Lecture title is required"
                                    }

                                    if (title.length < 3) {
                                        return "Lecture title must contain at least 3 characters"
                                    }

                                    if (title.length > 100) {
                                        return "Lecture title cannot exceed 100 characters"
                                    }

                                    return true
                                },
                            })}

                            className="form-style w-full"
                        />

                        {errors.lectureTitle && (

                            <span className="ml-2 text-xs tracking-wide text-pink-200">

                                {errors.lectureTitle.message}

                            </span>
                        )}

                    </div>

                    {/* Lecture Description */}

                    <div className="flex flex-col space-y-2">

                        <label
                            className="text-sm text-richblack-5"
                            htmlFor="lectureDesc"
                        >
                            Lecture Description{" "}

                            {!view && (
                                <sup className="text-pink-200">
                                    *
                                </sup>
                            )}

                        </label>

                        <textarea
                            disabled={view || loading}
                            id="lectureDesc"
                            placeholder="Enter Lecture Description"

                            {...register("lectureDesc", {

                                required:
                                    "Lecture description is required",

                                validate: (value) => {

                                    const desc = value.trim()

                                    if (!desc) {
                                        return "Lecture description is required"
                                    }

                                    if (desc.length < 10) {
                                        return "Lecture description must contain at least 10 characters"
                                    }

                                    if (desc.length > 255) {
                                        return "Lecture description cannot exceed 255 characters"
                                    }

                                    return true
                                },
                            })}

                            className="form-style min-h-[130px] w-full resize-y"
                        />

                        {errors.lectureDesc && (

                            <span className="ml-2 text-xs tracking-wide text-pink-200">

                                {errors.lectureDesc.message}

                            </span>
                        )}

                    </div>

                    {/* Free Preview Option */}

                    <div className="flex flex-col gap-3 rounded-lg border border-richblack-600 bg-richblack-700 p-4">

                        <div className="flex items-center gap-3">

                            <input
                                type="checkbox"
                                id="freePreview"
                                disabled={view || loading}

                                {...register("freePreview")}

                                className="h-5 w-5 cursor-pointer accent-yellow-50"
                            />

                            <label
                                htmlFor="freePreview"
                                className="cursor-pointer font-semibold text-richblack-5"
                            >
                                Mark as Free Preview
                            </label>

                        </div>

                        <p className="text-sm text-richblack-200">
                            Allow students to watch this lecture
                            without purchasing the course.
                        </p>

                        {isFreePreview ? (

                            <p className="text-xs font-medium text-caribbeangreen-100">
                                This lecture will be available
                                as a free preview.
                            </p>

                        ) : (

                            <p className="text-xs text-richblack-300">
                                This lecture will require course access.
                            </p>

                        )}

                        {errors.freePreview && (

                            <span className="text-xs text-pink-200">
                                {errors.freePreview.message}
                            </span>

                        )}

                    </div>

                    {/* Save Button */}

                    {!view && (

                        <div className="flex justify-end">

                            <IconBtn
                                type="submit"
                                disabled={loading}
                                text={
                                    loading
                                        ? "Saving..."
                                        : edit
                                            ? "Save Changes"
                                            : "Save Lecture"
                                }
                            />

                        </div>

                    )}

                </form>

            </div>

        </div>
    )
}
