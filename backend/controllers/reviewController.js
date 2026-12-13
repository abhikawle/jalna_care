import doctorModel from "../models/doctorModel.js"
import appointmentModel from "../models/appointmentModel.js"
import reviewReportModel from "../models/reviewReportModel.js"

// API to submit or update a review for an appointment
const submitReview = async (req, res) => {
    try {
        const { appointmentId, docId, rating, comment } = req.body
        const userId = req.body.userId

        if (!appointmentId || !docId || !rating) {
            return res.json({ success: false, message: "Missing required fields" })
        }

        if (rating < 1 || rating > 5) {
            return res.json({ success: false, message: "Rating must be between 1 and 5" })
        }

        // Verify appointment exists and belongs to user
        const appointment = await appointmentModel.findById(appointmentId)
        if (!appointment) {
            return res.json({ success: false, message: "Appointment not found" })
        }

        if (appointment.userId !== userId) {
            return res.json({ success: false, message: "Not authorized to review this appointment" })
        }
        if (appointment.docId !== docId) {
            return res.json({ success: false, message: "Appointment does not belong to this physiotherapist" })
        }

        if (!appointment.isCompleted || appointment.cancelled) {
            return res.json({ success: false, message: "Can only review completed appointments" })
        }

        // Get doctor and user data for review
        const doctor = await doctorModel.findById(docId)
        if (!doctor) {
            return res.json({ success: false, message: "Physiotherapist not found" })
        }

        const userName = appointment.userData?.name || "Anonymous"

        // Update or add review to appointment
        appointment.review = {
            rating,
            comment: comment || '',
            reviewedAt: new Date()
        }
        appointment.hasReview = true
        await appointment.save()

        // Check if review already exists for this appointment in doctor's reviews
        const existingReviewIndex = doctor.reviews.findIndex(
            r => r.userId === userId && r.appointmentId === appointmentId
        )

        if (existingReviewIndex > -1) {
            // Update existing review
            doctor.reviews[existingReviewIndex] = {
                userId,
                userName,
                appointmentId,
                rating,
                comment: comment || '',
                createdAt: new Date()
            }
        } else {
            // Add new review
            doctor.reviews.push({
                userId,
                userName,
                appointmentId,
                rating,
                comment: comment || '',
                createdAt: new Date()
            })
        }

        // Recalculate average rating
        const totalRating = doctor.reviews.reduce((sum, review) => sum + review.rating, 0)
        doctor.avgRating = Math.round((totalRating / doctor.reviews.length) * 10) / 10
        doctor.totalReviews = doctor.reviews.length

        await doctor.save()

        res.json({
            success: true,
            message: "Review submitted successfully",
            avgRating: doctor.avgRating,
            totalReviews: doctor.totalReviews
        })

    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

// API to get reviews for a doctor (for display on appointment page)
const getDoctorReviews = async (req, res) => {
    try {
        const { docId } = req.body

        if (!docId) {
            return res.json({ success: false, message: "Physiotherapist ID required" })
        }

        const doctor = await doctorModel.findById(docId)
        if (!doctor) {
            return res.json({ success: false, message: "Physiotherapist not found" })
        }

        // Sort reviews by most recent first
        const sortedReviews = doctor.reviews.sort((a, b) => 
            new Date(b.createdAt) - new Date(a.createdAt)
        )

        res.json({
            success: true,
            reviews: sortedReviews,
            avgRating: doctor.avgRating,
            totalReviews: doctor.totalReviews
        })

    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

// API to check if user has reviewed an appointment
const hasUserReviewed = async (req, res) => {
    try {
        const { appointmentId } = req.body
        const userId = req.body.userId

        const appointment = await appointmentModel.findById(appointmentId)
        if (!appointment) {
            return res.json({ success: false, message: "Appointment not found" })
        }
        if (appointment.userId !== userId) {
            return res.status(403).json({ success: false, message: "Not authorized to view this review" })
        }

        res.json({
            success: true,
            hasReview: appointment.hasReview,
            review: appointment.review || null
        })

    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

// API to delete a review (admin/moderator only)
const respondToReview = async (req, res) => {
    try {
        const docId = req.body.docId
        const { appointmentId, response } = req.body
        if (!docId || !appointmentId || !String(response || '').trim()) {
            return res.status(400).json({ success: false, message: 'Appointment and professional response are required.' })
        }
        const appointment = await appointmentModel.findOne({ _id: appointmentId, docId })
        if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found.' })
        const doctor = await doctorModel.findById(docId)
        if (!doctor) return res.status(404).json({ success: false, message: 'Physiotherapist not found.' })
        const reviewIndex = (doctor.reviews || []).findIndex((review) =>
            String(review.appointmentId) === String(appointmentId)
        )
        if (reviewIndex < 0) return res.status(404).json({ success: false, message: 'Review not found.' })
        doctor.reviews[reviewIndex].professionalResponse = String(response).trim().slice(0, 1000)
        doctor.reviews[reviewIndex].professionalResponseAt = new Date()
        await doctor.save()
        return res.json({ success: true, message: 'Professional response saved.' })
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Unable to save professional response.' })
    }
}

const reportReview = async (req, res) => {
    try {
        const { userId, docId, appointmentId, reason, description } = req.body
        if (!docId || !reason || !['inappropriate','false-information','medical-sensitive','harassment','spam','other'].includes(reason)) {
            return res.status(400).json({ success: false, message: 'Valid review report details are required.' })
        }
        const appointment = appointmentId
            ? await appointmentModel.findOne({ _id: appointmentId, userId, docId })
            : null
        if (appointmentId && !appointment) {
            return res.status(403).json({ success: false, message: 'You cannot report this review.' })
        }
        const report = await reviewReportModel.create({
            reviewerId: String(userId),
            docId: String(docId),
            appointmentId: appointmentId || null,
            reason,
            description: String(description || '').trim().slice(0, 1000)
        })
        return res.status(201).json({ success: true, reportId: report._id })
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Unable to submit review report.' })
    }
}

const deleteReview = async (req, res) => {
    try {
        const { docId, userId, appointmentId } = req.body

        if (!docId || !userId) {
            return res.json({ success: false, message: "Missing required fields" })
        }

        const doctor = await doctorModel.findById(docId)
        if (!doctor) {
            return res.json({ success: false, message: "Physiotherapist not found" })
        }

        // Remove review from doctor's reviews
        const initialLength = doctor.reviews.length
        doctor.reviews = doctor.reviews.filter(
            r => !(r.userId === userId && (r.appointmentId === appointmentId || !appointmentId))
        )

        if (doctor.reviews.length === initialLength) {
            return res.json({ success: false, message: "Review not found" })
        }

        // Update appointment if appointment ID was provided
        if (appointmentId) {
            const appointment = await appointmentModel.findById(appointmentId)
            if (appointment) {
                appointment.hasReview = false
                appointment.review = null
                await appointment.save()
            }
        }

        // Recalculate average rating
        if (doctor.reviews.length > 0) {
            const totalRating = doctor.reviews.reduce((sum, review) => sum + review.rating, 0)
            doctor.avgRating = Math.round((totalRating / doctor.reviews.length) * 10) / 10
        } else {
            doctor.avgRating = 0
        }
        doctor.totalReviews = doctor.reviews.length

        await doctor.save()

        res.json({
            success: true,
            message: "Review deleted successfully",
            avgRating: doctor.avgRating,
            totalReviews: doctor.totalReviews
        })

    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

export { submitReview, getDoctorReviews, hasUserReviewed, respondToReview, reportReview, deleteReview }
