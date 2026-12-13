import mongoose from "mongoose"

const appointmentSchema = new mongoose.Schema({
    userId: { type: String, required: true },
    docId: { type: String, required: true },
    slotDate: { type: String, required: true },
    slotTime: { type: String, required: true },
    slotId: { type: String, default: null },
    consultationType: { type: String, enum: ['in-clinic', 'video', 'home-visit', 'same-day'], default: 'in-clinic' },
    patientAddress: { type: Object, default: null },
    homeVisitFee: { type: Number, default: 0 },
    isUrgent: { type: Boolean, default: false },
    userData: { type: Object, required: true },
    docData: { type: Object, required: true },
    amount: { type: Number, required: true },
    platformCommission: { type: Number, default: 0 },
    physiotherapistEarnings: { type: Number, default: 0 },
    date: { type: Number, required: true },
    cancelled: { type: Boolean, default: false },
    payment: { type: Boolean, default: false },
    isCompleted: { type: Boolean, default: false },
    status: { type: String, enum: ['Requested','Confirmed','On the Way','Arrived','In Progress','Completed','Rejected','Cancelled','Rescheduled','No-show','Expired'], default: 'Confirmed' },
    statusHistory: [{
        status: { type: String, required: true },
        changedByRole: { type: String, enum: ['patient','doctor','admin','system'], required: true },
        changedById: { type: String, default: null },
        reason: { type: String, default: '' },
        changedAt: { type: Date, default: Date.now }
    }],
    arrivalOtpHash: { type: String, default: null },
    arrivalOtpExpiresAt: { type: Date, default: null },
    arrivalOtpAttempts: { type: Number, default: 0 },
    arrivalOtpUsedAt: { type: Date, default: null },
    patientCompletionAcknowledgedAt: { type: Date, default: null },
    patientLocationShared: { type: Boolean, default: false },
    patientLocationConsentAt: { type: Date, default: null },
    parentAppointmentId: { type: String, default: null },
    followUpFor: { type: String, default: null },
    recurrenceKey: { type: String, default: null },
    familyMember: {
        name: { type: String, default: '' },
        relationship: { type: String, default: '' },
        phone: { type: String, default: '' },
        age: { type: Number, default: null }
    },
    healthConcern: { type: String, default: '' },
    landmark: { type: String, default: '' },
    visitInstructions: { type: String, default: '' },
    treatmentType: { type: String, default: '' },
    treatmentDurationMinutes: { type: Number, default: 30, min: 15 },
    consultationCharges: { type: Number, default: 0 },
    travelCharges: { type: Number, default: 0 },
    additionalCharges: { type: Number, default: 0 },
    totalAmount: { type: Number, default: 0 },
    rescheduledFrom: { type: String, default: null },
    rescheduledTo: { type: String, default: null },
    hasReview: { type: Boolean, default: false },
    review: {
        rating: { type: Number, min: 1, max: 5 },
        comment: { type: String, default: '' },
        reviewedAt: { type: Date },
        moderationStatus: { type: String, enum: ['pending', 'approved', 'flagged'], default: 'approved' },
        moderationReason: { type: String, default: '' },
        moderatedBy: { type: String, default: '' },
        moderatedAt: { type: Date, default: null }
    }
})

const appointmentModel = mongoose.models.appointment || mongoose.model("appointment", appointmentSchema)
export default appointmentModel