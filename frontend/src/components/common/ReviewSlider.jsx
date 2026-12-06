import React, { useEffect, useState } from "react"
import ReactStars from "react-rating-stars-component"
import { Swiper, SwiperSlide } from "swiper/react"

import "swiper/css"
import "swiper/css/free-mode"
import "swiper/css/pagination"
import "../../App.css"
import { FaStar } from "react-icons/fa"
import { Autoplay, FreeMode, Pagination } from "swiper/modules"

import { apiConnector } from "../../services/apiconnector"
import { ratingsEndpoints } from "../../services/apis"

const FALLBACK_REVIEWS = [
  {
    user: { firstName: "Aarav", lastName: "Sharma" },
    course: { courseName: "Full Stack Web Development" },
    review:
      "The project-based curriculum helped me go from basics to building and deploying complete web apps confidently.",
    rating: 4.9,
  },
  {
    user: { firstName: "Priya", lastName: "Verma" },
    course: { courseName: "React & Modern Frontend" },
    review:
      "Clear explanations, responsive UI challenges, and quick mentor feedback made every module super engaging.",
    rating: 4.8,
  },
  {
    user: { firstName: "Rohan", lastName: "Mehta" },
    course: { courseName: "Java Spring Boot Mastery" },
    review:
      "Loved how backend APIs and security concepts were explained step-by-step with real production examples.",
    rating: 5.0,
  },
  {
    user: { firstName: "Neha", lastName: "Kapoor" },
    course: { courseName: "Data Structures & Algorithms" },
    review:
      "Well-structured coding tracks and quizzes kept me consistent and helped me crack my technical interviews.",
    rating: 4.7,
  },
];

function ReviewSlider() {
  const [reviews, setReviews] = useState(FALLBACK_REVIEWS)
  const truncateWords = 18

  useEffect(() => {
    let isMounted = true
    ;(async () => {
      try {
        const { data } = await apiConnector(
          "GET",
          ratingsEndpoints.REVIEWS_DETAILS_API
        )
        if (isMounted && data?.success && Array.isArray(data?.data) && data.data.length > 0) {
          setReviews(data.data)
        }
      } catch (error) {
        // Keep fallback reviews when backend is offline
      }
    })()
    return () => {
      isMounted = false
    }
  }, [])

  return (
    <div className="w-full text-white">
      <div className="my-4 w-full">
        <Swiper
          slidesPerView={1}
          spaceBetween={20}
          loop={reviews.length > 3}
          freeMode={true}
          autoplay={{
            delay: 3000,
            disableOnInteraction: false,
          }}
          pagination={{ clickable: true }}
          breakpoints={{
            640: { slidesPerView: 2, spaceBetween: 20 },
            1024: { slidesPerView: 3, spaceBetween: 24 },
            1280: { slidesPerView: 4, spaceBetween: 24 },
          }}
          modules={[FreeMode, Pagination, Autoplay]}
          className="w-full pb-12"
        >
          {reviews.map((review, i) => {
            const firstName = review?.user?.firstName || "Learner"
            const lastName = review?.user?.lastName || ""
            const ratingValue = Number(review?.rating || 5)
            const words = (review?.review || "").split(" ")

            return (
              <SwiperSlide key={i} className="!h-auto">
                <div className="flex h-full min-h-[210px] flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-[#0D1426]/90 p-5 text-sm text-richblack-25 shadow-lg transition-colors hover:border-[#12D8FA]/35">
                  <div className="flex items-center gap-3.5">
                    <img
                      src={
                        review?.user?.image
                          ? review.user.image
                          : `https://api.dicebear.com/5.x/initials/svg?seed=${firstName} ${lastName}`
                      }
                      alt={`${firstName} ${lastName}`}
                      className="h-10 w-10 shrink-0 rounded-full border border-white/15 object-cover"
                    />
                    <div className="min-w-0">
                      <h3 className="truncate font-semibold text-richblack-5">
                        {`${firstName} ${lastName}`.trim()}
                      </h3>
                      <p className="truncate text-xs font-medium text-richblack-300">
                        {review?.course?.courseName || "EduHub Course"}
                      </p>
                    </div>
                  </div>

                  <p className="text-sm leading-relaxed text-richblack-100">
                    “
                    {words.length > truncateWords
                      ? `${words.slice(0, truncateWords).join(" ")} ...`
                      : review?.review}
                    ”
                  </p>

                  <div className="flex items-center gap-2 border-t border-white/5 pt-3">
                    <span className="font-semibold text-yellow-50">
                      {ratingValue.toFixed(1)}
                    </span>
                    <ReactStars
                      count={5}
                      value={ratingValue}
                      size={18}
                      edit={false}
                      activeColor="#FFD60A"
                      emptyIcon={<FaStar />}
                      fullIcon={<FaStar />}
                    />
                  </div>
                </div>
              </SwiperSlide>
            )
          })}
        </Swiper>
      </div>
    </div>
  )
}

export default ReviewSlider
