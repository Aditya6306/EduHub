import { useEffect, useState } from "react"
import { useDispatch, useSelector } from "react-redux"
import { Outlet, useParams } from "react-router-dom"

import CourseReviewModal from "../components/core/ViewCourse/CourseReviewModal"
import VideoDetailsSidebar from "../components/core/ViewCourse/VideoDetailsSidebar"
import { getFullDetailsOfCourse, fetchCourseDetails } from "../services/operations/courseDetailsAPI"
import {
  setCompletedLectures,
  setCourseSectionData,
  setEntireCourseData,
  setTotalNoOfLectures,
} from "../slices/viewCourseSlice"


export default function ViewCourse() {
  const { courseId } = useParams()
  const { token } = useSelector((state) => state.auth)
  const dispatch = useDispatch()
  const [reviewModal, setReviewModal] = useState(false)

  // useEffect(() => {
  //   ;(async () => {
  //     const courseData = await fetchCourseDetails(courseId, token)
  //     // console.log("Course Data here... ", courseData.courseDetails)
  //     dispatch(setCourseSectionData(courseData.courseDetails.courseContent))
  //     dispatch(setEntireCourseData(courseData.courseDetails))
  //     dispatch(setCompletedLectures(courseData.completedVideos))
  //     let lectures = 0
  //     courseData?.courseDetails?.courseContent?.forEach((sec) => {
  //       lectures += sec.subSection.length
  //     })
  //     dispatch(setTotalNoOfLectures(lectures))
  //   })()
  //   // eslint-disable-next-line react-hooks/exhaustive-deps
  // }, [])

  useEffect(() => {
  const fetchData = async () => {
    try {
      const courseData = await fetchCourseDetails(courseId, token);

      const course = courseData.courseDetails;

      if (!course) {
        throw new Error("Course details not found");
      }

      // Normalize backend data
      const sections = course.courseContent.map((section) => ({
        ...section,
        subSection: section.subSections || [],
      }));

      const normalizedCourse = {
        ...course,
        courseContent: sections,
      };

      dispatch(setCourseSectionData(sections));
      dispatch(setEntireCourseData(normalizedCourse));
      dispatch(setCompletedLectures(courseData.completedVideos || []));

      const totalLectures = sections.reduce(
        (total, section) => total + section.subSection.length,
        0
      );

      dispatch(setTotalNoOfLectures(totalLectures));

    } catch (error) {
      console.error("Error fetching course:", error);
    }
  };

  fetchData();
}, [courseId, token, dispatch]);

  return (
    <>
      <div className="relative flex min-h-[calc(100vh-3.5rem)]">
        <VideoDetailsSidebar setReviewModal={setReviewModal} />
        <div className="h-[calc(100vh-3.5rem)] flex-1 overflow-auto">
          <div className="mx-6">
            <Outlet />
          </div>
        </div>
      </div>
      {reviewModal && <CourseReviewModal setReviewModal={setReviewModal} />}
    </>
  )


  
}