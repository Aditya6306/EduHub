
import { useEffect, useState } from "react"
import { useDropzone } from "react-dropzone"
import { FiUploadCloud } from "react-icons/fi"
import { toast } from "../../../../utils/toast"
import ReactPlayer from "react-player"

export default function Upload({
    name,
    label,
    register,
    setValue,
    errors,
    video = false,
    viewData = null,
    editData = null,
    disabled = false,
    optional = false,
}) {

    const [selectedFile, setSelectedFile] =
        useState(null)

    const [previewSource, setPreviewSource] =
        useState(viewData || editData || "")

    // Maximum file size
    const maxSizeMB = video ? 100 : 500

    const maxSize = maxSizeMB * 1024 * 1024

    const isOptional = optional || Boolean(editData)

    // ==========================================
    // REGISTER FIELD WITH REACT HOOK FORM
    // ==========================================

    useEffect(() => {

        register(name, {

            required: isOptional
                ? false
                : `${label} is required`,

            validate: (value) => {

                if (viewData) return true

                // Existing file is retained during editing
                if (isOptional && !value) {
                    return true
                }

                if (value instanceof File) {

                    if (value.size === 0) {
                        return "File cannot be empty"
                    }

                    const expectedType =
                        video ? "video/" : "image/"

                    if (!value.type.startsWith(expectedType)) {

                        return `Please upload a valid ${
                            video ? "video" : "image"
                        } file`
                    }

                    if (value.size > maxSize) {

                        return `File size cannot exceed ${maxSizeMB} MB`
                    }

                    return true
                }

                if (editData && value === editData) {
                    return true
                }

                return `${label} is required`
            },
        })

    }, [
        register,
        name,
        label,
        video,
        viewData,
        editData,
        isOptional,
        maxSize,
        maxSizeMB,
    ])

    // ==========================================
    // PRESERVE EXISTING FILE
    // ==========================================

    useEffect(() => {

        if (!selectedFile) {

            setValue(
                name,
                viewData || editData || null
            )

            setPreviewSource(
                viewData || editData || ""
            )
        }

    }, [
        name,
        viewData,
        editData,
        selectedFile,
        setValue,
    ])

    // ==========================================
    // GENERATE LOCAL FILE PREVIEW
    // ==========================================

    useEffect(() => {

        if (!selectedFile) return

        const objectUrl =
            URL.createObjectURL(selectedFile)

        setPreviewSource(objectUrl)

        return () => {

            URL.revokeObjectURL(objectUrl)
        }

    }, [selectedFile])

    // ==========================================
    // HANDLE FILE SELECTION
    // ==========================================

    const onDrop = (acceptedFiles) => {

        const file = acceptedFiles[0]

        if (!file) return

        if (file.size === 0) {

            toast.error("File cannot be empty")

            return
        }

        setSelectedFile(file)

        setValue(name, file, {
            shouldValidate: true,
            shouldDirty: true,
        })
    }

    // ==========================================
    // HANDLE REJECTED FILES
    // ==========================================

    const onDropRejected = (rejectedFiles) => {

        const error =
            rejectedFiles[0]?.errors?.[0]

        if (error?.code === "file-too-large") {

            toast.error(
                `File size cannot exceed ${maxSizeMB} MB`
            )

        } else if (
            error?.code === "too-many-files"
        ) {

            toast.error(
                "Please select only one file"
            )

        } else {

            toast.error(
                `Please select a valid ${
                    video ? "video" : "image"
                } file`
            )
        }
    }

    // ==========================================
    // DROPZONE CONFIGURATION
    // ==========================================

    const {
        getRootProps,
        getInputProps,
        isDragActive,
        open,
    } = useDropzone({

        accept: video
            ? {
                "video/*": [
                    ".mp4",
                    ".webm",
                    ".mov",
                ],
            }
            : {
                "image/*": [
                    ".jpeg",
                    ".jpg",
                    ".png",
                ],
            },

        multiple: false,

        maxSize: maxSize,

        disabled:
            disabled || Boolean(viewData),

        onDrop,

        onDropRejected,
    })

    // ==========================================
    // CANCEL NEW FILE SELECTION
    // ==========================================

    const cancelSelection = () => {

        setSelectedFile(null)

        setPreviewSource(editData || "")

        setValue(
            name,
            editData || null,
            {
                shouldValidate: true,
                shouldDirty: true,
            }
        )
    }

    return (

        <div className="flex w-full flex-col space-y-2">

            {/* Field Label */}

            <label
                className="text-sm text-richblack-5"
                htmlFor={name}
            >

                {label}{" "}

                {!viewData && !isOptional && (

                    <sup className="text-pink-200">
                        *
                    </sup>

                )}

                {isOptional && !viewData && (

                    <span className="text-xs text-richblack-300">
                        (Optional)
                    </span>

                )}

            </label>

            {/* Upload Container */}

            <div
                className={`${
                    isDragActive
                        ? "bg-richblack-600"
                        : "bg-richblack-700"
                } flex min-h-[200px] w-full items-center justify-center overflow-hidden rounded-md border-2 border-dotted border-richblack-500 sm:min-h-[250px]`}
            >

                {previewSource ? (

                    <div className="flex w-full min-w-0 flex-col p-3 sm:p-6">

                        {/* Image Preview */}

                        {!video ? (

                            <img
                                src={previewSource}
                                alt="Preview"
                                className="max-h-[350px] w-full rounded-md object-contain"
                            />

                        ) : (

                            /* Video Preview */

                            <div className="relative aspect-video w-full overflow-hidden rounded-md bg-black">

                                <ReactPlayer
                                    src={previewSource}
                                    controls
                                    width="100%"
                                    height="100%"
                                    style={{
                                        position: "absolute",
                                        top: 0,
                                        left: 0,
                                    }}
                                />

                            </div>

                        )}

                        {/* File Actions */}

                        {!viewData && (

                            <div className="mt-4 flex flex-wrap justify-center gap-4">

                                <button
                                    type="button"
                                    disabled={disabled}
                                    onClick={open}
                                    className="text-yellow-50 underline disabled:opacity-50"
                                >

                                    Change File

                                </button>

                                <input
                                    {...getInputProps({
                                        id: name,
                                    })}
                                />

                                {selectedFile && (

                                    <button
                                        type="button"
                                        disabled={disabled}
                                        onClick={cancelSelection}
                                        className="text-richblack-400 underline disabled:opacity-50"
                                    >

                                        Cancel

                                    </button>

                                )}

                            </div>

                        )}

                    </div>

                ) : disabled ? (

                    <div className="p-6 text-center text-sm text-richblack-300">

                        No file preview available

                    </div>

                ) : (

                    /* Drag and Drop Area */

                    <div
                        {...getRootProps()}
                        className="flex w-full cursor-pointer flex-col items-center p-4 sm:p-6"
                    >

                        <input
                            {...getInputProps({
                                id: name,
                            })}
                        />

                        <div className="grid aspect-square w-14 place-items-center rounded-full bg-pure-greys-800">

                            <FiUploadCloud className="text-2xl text-yellow-50" />

                        </div>

                        <p className="mt-3 max-w-[240px] text-center text-sm text-richblack-200">

                            Drag and drop a{" "}

                            {video ? "video" : "image"},

                            or click to{" "}

                            <span className="font-semibold text-yellow-50">

                                Browse

                            </span>

                            {" "}a file

                        </p>

                        <p className="mt-4 text-center text-xs text-richblack-200">

                            Maximum file size: {maxSizeMB} MB

                        </p>

                        {isOptional && (

                            <p className="mt-2 text-center text-xs text-caribbeangreen-100">

                                Leave empty to retain the existing file.

                            </p>

                        )}

                    </div>

                )}

            </div>

            {/* Selected File Information */}

            {selectedFile && (

                <div className="flex flex-wrap items-center justify-between gap-2 rounded-md bg-richblack-800 p-3 text-xs text-richblack-200">

                    <span className="break-all">

                        {selectedFile.name}

                    </span>

                    <span>

                        {(
                            selectedFile.size /
                            (1024 * 1024)
                        ).toFixed(2)} MB

                    </span>

                </div>

            )}

            {/* Validation Error */}

            {errors[name] && (

                <span className="ml-2 text-xs tracking-wide text-pink-200">

                    {errors[name].message ||
                        `${label} is required`}

                </span>

            )}

        </div>
    )
}
