
import { useState } from "react"
import { useForm } from "react-hook-form"
import { toast } from "../../../../../utils/toast"
import { IoAddCircleOutline } from "react-icons/io5"
import { MdNavigateNext } from "react-icons/md"
import { useDispatch, useSelector } from "react-redux"

import {
    createSection,
    updateSection,
} from "../../../../../services/operations/courseDetailsAPI"

import {
    setCourse,
    setEditCourse,
    setStep,
} from "../../../../../slices/courseSlice"

import IconBtn from "../../../../common/IconBtn"
import NestedView from "./NestedView"


export default function CourseBuilderForm() {

    const {
        register,
        handleSubmit,
        setValue,
        setError,
        clearErrors,
        reset,
        formState: { errors },
    } = useForm({
        mode: "onChange",
        defaultValues: {
            sectionName: "",
        },
    })

    const { course } = useSelector(
        (state) => state.course
    )

    const { token } = useSelector(
        (state) => state.auth
    )

    const [loading, setLoading] = useState(false)

    const [editSectionName, setEditSectionName] =
        useState(null)

    const dispatch = useDispatch()


    // Handle form submission

    const onSubmit = async (data) => {

        if (loading) return

        if (!course?.id) {
            toast.error("Course details not found")
            return
        }

        if (!token) {
            toast.error("Please login to continue")
            return
        }

        setLoading(true)

        try {

            if (editSectionName !== null) {

                // Update existing section

                const result = await updateSection(
                    {
                        sectionName: data.sectionName.trim(),
                        sectionId: editSectionName,
                    },
                    token
                )

                if (result) {

                    const updatedCourseContent =
                        (course.courseContent || []).map(
                            (section) =>
                                section.id === editSectionName
                                    ? { ...section, ...result }
                                    : section
                        )

                    dispatch(
                        setCourse({
                            ...course,
                            courseContent: updatedCourseContent,
                        })
                    )
                }

            } else {

                // Create new section

                const result = await createSection(
                    {
                        sectionName: data.sectionName.trim(),
                        courseId: course.id,
                    },
                    token
                )

                if (result) {

                    dispatch(setCourse(result))

                }
            }

            setEditSectionName(null)

            reset({
                sectionName: "",
            })

        } catch (error) {

            const responseData =
                error?.response?.data

            const sectionNameError =
                responseData?.errors?.sectionName

            if (sectionNameError) {

                setError("sectionName", {
                    type: "server",
                    message: sectionNameError,
                })

            } else {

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


    // Cancel section editing

    const cancelEdit = () => {

        setEditSectionName(null)

        reset({
            sectionName: "",
        })
    }


    // Populate form when editing a section

    const handleChangeEditSectionName = (
        sectionId,
        sectionName
    ) => {

        if (loading) return

        if (editSectionName === sectionId) {

            cancelEdit()

            return
        }

        setEditSectionName(sectionId)

        clearErrors("sectionName")

        setValue("sectionName", sectionName, {
            shouldValidate: true,
        })
    }


    // Move to publishing step

    const goToNext = () => {

        const sections = course?.courseContent || []

        if (sections.length === 0) {

            toast.error("Please add at least one section")

            return
        }

        const hasEmptySection = sections.some(
            (section) =>
                !section.subSections ||
                section.subSections.length === 0
        )

        if (hasEmptySection) {

            toast.error(
                "Please add at least one lecture in each section"
            )

            return
        }

        dispatch(setStep(3))
    }


    // Move back to course information

    const goBack = () => {

        dispatch(setEditCourse(true))

        dispatch(setStep(1))
    }


    return (

        <div className="space-y-8 rounded-md border-[1px] border-richblack-700 bg-richblack-800 p-6">

            <p className="text-2xl font-semibold text-richblack-5">
                Course Builder
            </p>

            <form
                noValidate
                onSubmit={handleSubmit(onSubmit)}
                className="space-y-4"
            >

                {/* Section name */}

                <div className="flex flex-col space-y-2">

                    <label
                        className="text-sm text-richblack-5"
                        htmlFor="sectionName"
                    >
                        Section Name{" "}
                        <sup className="text-pink-200">*</sup>
                    </label>

                    <input
                        id="sectionName"
                        disabled={loading}
                        placeholder="Add a section to build your course"

                        {...register("sectionName", {
                            required: "Section name is required",

                            validate: (value) => {

                                const name = value.trim()

                                if (!name) {
                                    return "Section name is required"
                                }

                                if (name.length < 3) {
                                    return "Section name must contain at least 3 characters"
                                }

                                if (name.length > 100) {
                                    return "Section name cannot exceed 100 characters"
                                }

                                return true
                            },
                        })}

                        className="form-style w-full"
                    />

                    {errors.sectionName && (

                        <span className="ml-2 text-xs tracking-wide text-pink-200">

                            {errors.sectionName.message}

                        </span>

                    )}

                </div>


                {/* Create / Update button */}

                <div className="flex items-end gap-x-4">

                    <IconBtn
                        type="submit"
                        disabled={loading}
                        text={
                            editSectionName !== null
                                ? "Save Section Name"
                                : "Create Section"
                        }
                        outline={true}
                    >

                        <IoAddCircleOutline
                            size={20}
                            className="text-yellow-50"
                        />

                    </IconBtn>

                    {editSectionName !== null && (

                        <button
                            type="button"
                            disabled={loading}
                            onClick={cancelEdit}
                            className="text-sm text-richblack-300 underline"
                        >

                            Cancel Edit

                        </button>

                    )}

                </div>

            </form>


            {/* Display course sections */}

            {course?.courseContent?.length > 0 && (

                <NestedView
                    handleChangeEditSectionName={
                        handleChangeEditSectionName
                    }
                />

            )}


            {/* Navigation buttons */}

            <div className="flex justify-end gap-x-3">

                <button
                    type="button"
                    disabled={loading}
                    onClick={goBack}
                    className="flex cursor-pointer items-center gap-x-2 rounded-md bg-richblack-300 py-[8px] px-[20px] font-semibold text-richblack-900"
                >

                    Back

                </button>

                <IconBtn
                    disabled={loading}
                    text="Next"
                    onclick={goToNext}
                >

                    <MdNavigateNext />

                </IconBtn>

            </div>

        </div>
    )
}
