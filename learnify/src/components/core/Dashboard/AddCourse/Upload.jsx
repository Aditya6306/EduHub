
import { useEffect, useState } from "react"
import { useDropzone } from "react-dropzone"
import { FiUploadCloud } from "react-icons/fi"
import { toast } from "react-hot-toast"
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
}) {

    const [selectedFile, setSelectedFile] =
        useState(null)

    const [previewSource, setPreviewSource] =
        useState(viewData || editData || "")


    // Register field with React Hook Form

    useEffect(() => {

        register(name, {

            required: `${label} is required`,

            validate: (value) => {

                if (viewData) return true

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

                    if (value.size > 500 * 1024 * 1024) {

                        return "File size cannot exceed 500 MB"

                    }

                    return true
                }

                if (
                    editData &&
                    value === editData
                ) {

                    return true

                }

                return `${label} is required`
            },
        })

    }, [register, name, label, video, viewData, editData])


    // Preserve existing file while editing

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


    // Generate local preview

    useEffect(() => {

        if (!selectedFile) return

        const objectUrl =
            URL.createObjectURL(selectedFile)

        setPreviewSource(objectUrl)

        return () => {

            URL.revokeObjectURL(objectUrl)

        }

    }, [selectedFile])


    // Handle selected file

    const onDrop = (acceptedFiles) => {

        const file = acceptedFiles[0]

        if (!file) return

        setSelectedFile(file)

        setValue(name, file, {
            shouldValidate: true,
            shouldDirty: true,
        })
    }


    // Handle rejected files

    const onDropRejected = (rejectedFiles) => {

        const error =
            rejectedFiles[0]?.errors?.[0]

        if (error?.code === "file-too-large") {

            toast.error("File size cannot exceed 500 MB")

        } else if (error?.code === "too-many-files") {

            toast.error("Please select only one file")

        } else {

            toast.error(
                `Please select a valid ${
                    video ? "video" : "image"
                } file`
            )
        }
    }


    const {
        getRootProps,
        getInputProps,
        isDragActive,
        open,
    } = useDropzone({

        accept: video
            ? { "video/*": [".mp4", ".webm", ".mov"] }
            : { "image/*": [".jpeg", ".jpg", ".png"] },

        multiple: false,

        maxSize: 500 * 1024 * 1024,

        disabled: disabled || Boolean(viewData),

        onDrop,

        onDropRejected,
    })


    // Cancel newly selected file

    const cancelSelection = () => {

        setSelectedFile(null)

        setPreviewSource(editData || "")

        setValue(name, editData || null, {
            shouldValidate: true,
        })
    }


    return (

        <div className="flex flex-col space-y-2">

            <label
                className="text-sm text-richblack-5"
                htmlFor={name}
            >

                {label}{" "}

                {!viewData && (
                    <sup className="text-pink-200">*</sup>
                )}

            </label>


            <div
                className={`${
                    isDragActive
                        ? "bg-richblack-600"
                        : "bg-richblack-700"
                } flex min-h-[250px] items-center justify-center rounded-md border-2 border-dotted border-richblack-500`}
            >

                {previewSource ? (

                    <div className="flex w-full flex-col p-6">

                        {!video ? (

                            <img
                                src={previewSource}
                                alt="Preview"
                                className="h-full w-full rounded-md object-cover"
                            />

                        ) : (

                            <div className="relative pt-[56.25%]">

                                <ReactPlayer
                                    url={previewSource}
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


                        {!viewData && (

                            <div className="mt-3 flex justify-center gap-4">

                                <button
                                    type="button"
                                    disabled={disabled}
                                    onClick={open}
                                    className="text-yellow-50 underline"
                                >

                                    Change File

                                </button>

                                <input {...getInputProps()} />

                                {selectedFile && (

                                    <button
                                        type="button"
                                        disabled={disabled}
                                        onClick={cancelSelection}
                                        className="text-richblack-400 underline"
                                    >

                                        Cancel

                                    </button>

                                )}

                            </div>

                        )}

                    </div>

                ) : (

                    <div
                        className="flex w-full cursor-pointer flex-col items-center p-6"
                        {...getRootProps()}
                    >

                        <input {...getInputProps()} />

                        <div className="grid aspect-square w-14 place-items-center rounded-full bg-pure-greys-800">

                            <FiUploadCloud className="text-2xl text-yellow-50" />

                        </div>

                        <p className="mt-2 max-w-[200px] text-center text-sm text-richblack-200">

                            Drag and drop a{" "}
                            {video ? "video" : "image"},
                            or click to{" "}

                            <span className="font-semibold text-yellow-50">

                                Browse

                            </span>{" "}

                            a file

                        </p>

                        <p className="mt-4 text-xs text-richblack-200">

                            Maximum file size: 500 MB

                        </p>

                    </div>

                )}

            </div>


            {errors[name] && (

                <span className="ml-2 text-xs tracking-wide text-pink-200">

                    {errors[name].message ||
                        `${label} is required`}

                </span>

            )}

        </div>
    )
}
