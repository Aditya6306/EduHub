import React, { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { apiConnector } from "../services/apiconnector";
import { courseEndpoints } from "../services/apis";
import Footer from "../components/common/Footer";

export default function CourseSearch() {
  const [params, setParams] = useSearchParams();
  const query = params.get("query") || "";
  const [input, setInput] = useState(query);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => { setInput(query); }, [query]);
  useEffect(() => {
    let active = true;
    setCourses([]);
    setError("");
    if (!query.trim()) { setLoading(false); return; }
    setLoading(true);
    apiConnector("GET", courseEndpoints.SEARCH_COURSES_API + "?query=" + encodeURIComponent(query))
      .then(response => { if (active) setCourses(Array.isArray(response.data) ? response.data : []); })
      .catch(() => { if (active) setError("Could not search courses. Please try again."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [query]);

  function submit(event) {
    event.preventDefault();
    const term = input.trim();
    setParams(term ? { query: term } : {});
  }

  return <>
    <main className="mx-auto w-11/12 max-w-maxContent flex-1 py-10 text-richblack-5 sm:py-16">
      <h1 className="text-3xl font-semibold sm:text-4xl">Search courses</h1>
      <p className="mt-3 text-richblack-200">Find published courses by name, keyword or category.</p>
      <form onSubmit={submit} className="my-6 flex flex-col gap-3 sm:flex-row">
        <label className="sr-only" htmlFor="course-search">Course name or keyword</label>
        <input id="course-search" type="search" value={input} onChange={e => setInput(e.target.value)}
          maxLength={200} placeholder="Search Java, React, web development..."
          className="min-w-0 flex-1 rounded-lg border border-richblack-600 bg-richblack-800 px-4 py-3 text-richblack-5" />
        <button type="submit" className="rounded-lg bg-yellow-50 px-6 py-3 font-semibold text-richblack-900">Search</button>
      </form>
      <div aria-live="polite">
        {loading ? <p>Searching courses...</p> : error ? <p role="alert">{error}</p>
          : query && courses.length === 0 ? <p>No courses found for &quot;{query}&quot;.</p>
          : query ? <p className="mb-5 text-richblack-200">{courses.length} result(s) for &quot;{query}&quot;</p>
          : <p className="text-richblack-200">Enter a keyword to get started.</p>}
      </div>
      {!loading && !error && <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {courses.map(course => <Link key={course.id} to={`/courses/getCourseDetails/${course.id}`}
          className="overflow-hidden rounded-xl border border-richblack-700 bg-richblack-800 transition hover:border-yellow-50">
          {course.thumbnail && <img src={course.thumbnail} alt="" className="h-44 w-full object-cover" />}
          <div className="space-y-2 p-4">
            <p className="text-sm text-richblack-200">{course.categoryName}</p>
            <h2 className="text-xl font-semibold">{course.courseName}</h2>
            <p className="line-clamp-3 text-sm text-richblack-100">{course.courseDescription}</p>
            <p className="font-medium text-yellow-50">{course.price === 0 ? "Free" : `Rs. ${course.price}`}</p>
          </div>
        </Link>)}
      </div>}
    </main>
    <Footer />
  </>;
}
