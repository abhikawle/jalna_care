import mongoose from 'mongoose'

const laboratoryBookingSchema = new mongoose.Schema({
    patientId: { type: String, required: true, index: true },
    laboratoryId: { type: String, required: true, index: true },
    testNames: [{ type: String }],
    homeCollection: { type: Boolean, default: false },
    address: { type: Object, default: null },
    scheduledAt: { type: Date, default: null },
    status: { type: String, enum: ['requested','confirmed','sample-collected','processing','report-ready','completed','cancelled'], default: 'requested' },
    reportDocumentId: { type: String, default: null },
    createdAt: { type: Date, default: Date.now }
})

const laboratoryBookingModel = mongoose.models.laboratoryBooking || mongoose.model('laboratoryBooking', laboratoryBookingSchema)
export default laboratoryBookingModel
