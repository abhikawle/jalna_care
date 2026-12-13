import mongoose from "mongoose";

const doctorSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    image: { type: String, required: true },
    speciality: { type: String, required: true },
    degree: { type: String, required: true },
    experience: { type: String, required: true },
    about: { type: String, required: true },
    available: { type: Boolean, default: true },
    fees: { type: Number, required: true },
    slots_booked: { type: Object, default: {} },
    address: { type: Object, required: true },
    district: { type: String, default: '' },
    taluka: { type: String, default: '' },
    date: { type: Number, required: true },
    
    // JalnaCare verification and trust fields
    verificationStatus: { type: String, enum: ['Draft','Pending Verification','Under Review','Additional Information Required','Approved','Rejected','Suspended','pending','verified','rejected','suspended'], default: 'Pending Verification' },
    active: { type: Boolean, default: true },
    languages: { type: [String], default: [] },
    qualifications: { type: [String], default: [] },
    verificationHistory: [{
        status: { type: String, required: true },
        reason: { type: String, default: '' },
        adminId: { type: String, default: null },
        at: { type: Date, default: Date.now }
    }],
    clinicName: { type: String, default: '' },
    clinicLicenseNumber: { type: String, default: '' },
    clinicAddress: { type: Object, default: { line1: '', line2: '', city: '', state: '', zipcode: '' } },
    phoneNumber: { type: String, default: '' },
    isDemo: { type: Boolean, default: false },
    providerType: { type: String, enum: ['individual', 'clinic', 'hospital'], default: 'individual' },
    consultationModes: { type: [String], default: ['in-clinic'] },
    homeVisitAvailable: { type: Boolean, default: false },
    homeVisitFee: { type: Number, default: 0 },
    serviceRadius: { type: Number, default: 0 },
    latitude: { type: Number, default: null },
    longitude: { type: Number, default: null },
    gender: { type: String, enum: ['', 'female', 'male'], default: '' },
    location: {
        type: { type: String, enum: ['Point'] },
        coordinates: { type: [Number], default: undefined },
    },
    sameDayAvailable: { type: Boolean, default: false },
    
    // Ratings and reviews summary
    avgRating: { type: Number, default: 0 },
    totalReviews: { type: Number, default: 0 },
    reviews: [{
        userId: { type: String, required: true },
        userName: { type: String, default: '' },
        rating: { type: Number, required: true, min: 1, max: 5 },
        comment: { type: String, default: '' },
        createdAt: { type: Date, default: Date.now },
        moderationStatus: { type: String, enum: ['pending', 'approved', 'flagged'], default: 'approved' },
        moderationReason: { type: String, default: '' },
        moderatedBy: { type: String, default: '' },
        moderatedAt: { type: Date, default: null }
        ,professionalResponse: { type: String, default: '', maxlength: 1000 }
        ,professionalResponseAt: { type: Date, default: null }
    }],
    
    // Trust signals for JalnaCare
    isVerified: { type: Boolean, default: false },
    verificationDate: { type: Date, default: null },
    rejectionReason: { type: String, default: '' },
}, { minimize: false })

doctorSchema.index({ location: '2dsphere' })

const doctorModel = mongoose.models.doctor || mongoose.model("doctor", doctorSchema);
export default doctorModel;