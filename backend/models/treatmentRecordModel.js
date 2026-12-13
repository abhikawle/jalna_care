import mongoose from 'mongoose'

const treatmentRecordSchema = new mongoose.Schema({
    appointmentId: { type: String, required: true, index: true },
    patientId: { type: String, required: true, index: true },
    doctorId: { type: String, required: true, index: true },
    recordType: { type: String, enum: ['assessment','plan','progress','exercise','note','report'], required: true },
    title: { type: String, required: true, maxlength: 200 },
    content: { type: String, required: true, maxlength: 10000 },
    exercisePlan: [{
        name: { type: String, default: '' },
        repetitions: { type: String, default: '' },
        frequency: { type: String, default: '' },
        instructions: { type: String, default: '' }
    }],
    consentGranted: { type: Boolean, default: false },
    consentVersion: { type: String, default: '' },
    consentTimestamp: { type: Date, default: null },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
})

treatmentRecordSchema.index({ patientId: 1, doctorId: 1, createdAt: -1 })

const treatmentRecordModel = mongoose.models.treatmentRecord || mongoose.model('treatmentRecord', treatmentRecordSchema)
export default treatmentRecordModel
