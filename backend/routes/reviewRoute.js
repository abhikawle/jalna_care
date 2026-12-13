import express from 'express'
import { submitReview, getDoctorReviews, hasUserReviewed, respondToReview, reportReview, deleteReview } from '../controllers/reviewController.js';
import authUser from '../middleware/authUser.js'
import authAdmin from '../middleware/authAdmin.js'
import authDoctor from '../middleware/authDoctor.js'

const reviewRouter = express.Router()

// User review endpoints (require auth)
reviewRouter.post('/submit', authUser, submitReview)
reviewRouter.post('/check', authUser, hasUserReviewed)
reviewRouter.post('/report', authUser, reportReview)
reviewRouter.post('/respond', authDoctor, respondToReview)

// Public endpoints
reviewRouter.post('/get-doctor-reviews', getDoctorReviews)

// Admin endpoints (will add admin auth later if needed)
reviewRouter.post('/delete', authAdmin, deleteReview)

export default reviewRouter
