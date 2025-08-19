import { createSlice, createAsyncThunk } from "@reduxjs/toolkit"
import axios from "axios"
import apiList from "../../api.json"

const BASE_URL = import.meta.env.VITE_API_BASE_URL

console.log("BASE_URL:", BASE_URL);
console.log("COURSE API:", BASE_URL + apiList.course.courses);

export const fetchCourses = createAsyncThunk("courses/fetchCourses", async (_, { rejectWithValue }) => {
  try {
    const response = await axios.get(BASE_URL + apiList.course.courses, {
      headers: {
        accept: "application/json"
        // If backend requires CSRF, include token:
        // "X-CSRFToken": "<your-csrf-token>"
      }
    })
    console.log("Fetched courses:", response.data)
    return response.data
  } catch (err) {
    console.error("Error fetching courses:", err)
    return rejectWithValue(err.response?.data || "Failed to fetch courses")
  }
})


export const enrollCourse = createAsyncThunk("courses/enrollCourse", async (courseId, { rejectWithValue }) => {
  try {
    const response = await axios.post(
      `${BASE_URL}/api/courses/enroll/`,
      { course_id: courseId },
      {
        headers: {
          accept: "application/json",
          "Content-Type": "application/json"
          // "X-CSRFToken": "<your-csrf-token>"
        }
      }
    )
    return response.data
  } catch (err) {
    return rejectWithValue(err.response?.data || "Failed to enroll in course")
  }
})

const coursesSlice = createSlice({
  name: "courses",
  initialState: {
    courses: [],
    loading: false,
    error: null,
    enrolledCourses: []
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      // Fetch courses
      .addCase(fetchCourses.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchCourses.fulfilled, (state, action) => {
        state.loading = false
        state.courses = action.payload.results || []
      })
      .addCase(fetchCourses.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })

      // Enroll course
      .addCase(enrollCourse.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(enrollCourse.fulfilled, (state, action) => {
        state.loading = false
        state.enrolledCourses.push(action.payload)
      })
      .addCase(enrollCourse.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
  }
})

export default coursesSlice.reducer
