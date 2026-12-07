
import { toast } from "../../utils/toast"
import { studentEndpoints } from "../apis"
import { apiConnector } from "../apiconnector"
import rzpLogo from "../../assets/Logo/rzp_logo.png"
import { setPaymentLoading } from "../../slices/courseSlice"
import { resetCart } from "../../slices/cartSlice"

const {
    ENROLL_FREE_COURSE_API,
    CHECK_ENROLLMENT_API,
    COURSE_PAYMENT_API,
    COURSE_VERIFY_API,
    SEND_PAYMENT_SUCCESS_EMAIL_API,
} = studentEndpoints


// =====================================================
// 1. ENROLL IN FREE COURSE
// =====================================================

export async function enrollFreeCourse(courseId, token) {

    if (!token) {
        toast.error("Please login to enroll")
        return false
    }

    if (!courseId) {
        toast.error("Invalid course ID")
        return false
    }

    const toastId = toast.loading("Enrolling in course...")

    try {

        const response = await apiConnector(
            "POST",
            `${ENROLL_FREE_COURSE_API}/${courseId}`,
            null,
            {
                Authorization: `Bearer ${token}`,
            }
        )

        console.log(
            "FREE COURSE ENROLLMENT RESPONSE:",
            response
        )

        if (
            response.status !== 200 ||
            !response.data?.success
        ) {

            throw new Error(
                response.data?.message ||
                "Could not enroll in course"
            )
        }

        toast.success(
            response.data?.message ||
            "Successfully enrolled in course"
        )

        return true

    } catch (error) {

        console.error(
            "FREE COURSE ENROLLMENT ERROR:",
            error
        )

        toast.error(
            error.response?.data?.message ||
            error.message ||
            "Could not enroll in course"
        )

        return false

    } finally {

        toast.dismiss(toastId)
    }
}


// =====================================================
// 2. CHECK COURSE ENROLLMENT STATUS
// =====================================================

export async function checkCourseEnrollment(courseId, token) {

    if (!token || !courseId) {
        return false
    }

    try {

        const response = await apiConnector(
            "GET",
            `${CHECK_ENROLLMENT_API}/${courseId}`,
            null,
            {
                Authorization: `Bearer ${token}`,
            }
        )

        console.log(
            "CHECK ENROLLMENT RESPONSE:",
            response
        )

        if (
            response.status !== 200 ||
            typeof response.data?.enrolled !== "boolean"
        ) {

            throw new Error(
                "Could not check enrollment status"
            )
        }

        return response.data.enrolled

    } catch (error) {

        console.error(
            "CHECK ENROLLMENT ERROR:",
            error
        )

        toast.error(
            error.response?.data?.message ||
            "Could not check enrollment status"
        )

        return null
    }
}


// =====================================================
// 3. LOAD RAZORPAY SDK
// =====================================================

function loadScript(src) {

    return new Promise((resolve) => {

        const script = document.createElement("script")

        script.src = src

        script.onload = () => {
            resolve(true)
        }

        script.onerror = () => {
            resolve(false)
        }

        document.body.appendChild(script)
    })
}


// =====================================================
// 4. PURCHASE PAID COURSE
// =====================================================

export async function buyCourse(
    token,
    courses,
    userDetails,
    navigate,
    dispatch
) {

    if (!token) {
        toast.error("Please login to purchase course")
        return
    }

    if (!courses?.length) {
        toast.error("No course selected")
        return
    }

    const toastId = toast.loading("Loading payment...")

    try {

        // Load Razorpay SDK

        const res = await loadScript(
            "https://checkout.razorpay.com/v1/checkout.js"
        )

        if (!res) {

            toast.error("Razorpay SDK failed to load")

            return
        }

        // Create payment order

        const orderResponse = await apiConnector(
            "POST",
            COURSE_PAYMENT_API,
            {
                courses,
            },
            {
                Authorization: `Bearer ${token}`,
            }
        )

        if (!orderResponse.data?.success) {

            throw new Error(
                orderResponse.data?.message ||
                "Could not create payment order"
            )
        }

        const order = orderResponse.data.message

        // Razorpay configuration

        const options = {

            key: process.env.REACT_APP_RAZORPAY_KEY,

            currency: order.currency,

            amount: `${order.amount}`,

            order_id: order.id,

            name: "EduHub",

            description: "Thank you for purchasing the course",

            image: rzpLogo,

            prefill: {
                name: `${userDetails?.firstName || ""}`,
                email: userDetails?.email || "",
            },

            handler: async function (response) {

                const verified = await verifyPayment(
                    {
                        ...response,
                        courses,
                    },
                    token,
                    navigate,
                    dispatch
                )

                if (verified) {

                    await sendPaymentSuccessEmail(
                        response,
                        order.amount,
                        token
                    )
                }
            },
        }

        const paymentObject =
            new window.Razorpay(options)

        paymentObject.on(
            "payment.failed",
            function (response) {

                toast.error("Payment failed")

                console.error(
                    "PAYMENT FAILED:",
                    response.error
                )
            }
        )

        paymentObject.open()

    } catch (error) {

        console.error(
            "PAYMENT API ERROR:",
            error
        )

        toast.error(
            error.response?.data?.message ||
            error.message ||
            "Could not make payment"
        )

    } finally {

        toast.dismiss(toastId)
    }
}


// =====================================================
// 5. SEND PAYMENT SUCCESS EMAIL
// =====================================================

async function sendPaymentSuccessEmail(
    response,
    amount,
    token
) {

    try {

        await apiConnector(
            "POST",
            SEND_PAYMENT_SUCCESS_EMAIL_API,
            {
                orderId: response.razorpay_order_id,

                paymentId: response.razorpay_payment_id,

                amount,
            },
            {
                Authorization: `Bearer ${token}`,
            }
        )

    } catch (error) {

        console.error(
            "PAYMENT SUCCESS EMAIL ERROR:",
            error
        )
    }
}


// =====================================================
// 6. VERIFY PAYMENT
// =====================================================

async function verifyPayment(
    bodyData,
    token,
    navigate,
    dispatch
) {

    const toastId = toast.loading("Verifying payment...")

    dispatch(setPaymentLoading(true))

    try {

        const response = await apiConnector(
            "POST",
            COURSE_VERIFY_API,
            bodyData,
            {
                Authorization: `Bearer ${token}`,
            }
        )

        if (!response.data?.success) {

            throw new Error(
                response.data?.message ||
                "Payment verification failed"
            )
        }

        toast.success(
            "Payment successful. You are enrolled in the course."
        )

        dispatch(resetCart())

        navigate("/dashboard/enrolled-courses")

        return true

    } catch (error) {

        console.error(
            "PAYMENT VERIFICATION ERROR:",
            error
        )

        toast.error(
            error.response?.data?.message ||
            error.message ||
            "Could not verify payment"
        )

        return false

    } finally {

        toast.dismiss(toastId)

        dispatch(setPaymentLoading(false))
    }
}
