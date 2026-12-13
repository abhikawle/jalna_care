import mongoose from 'mongoose'

const pharmacyOrderSchema = new mongoose.Schema({
    patientId: { type: String, required: true, index: true },
    pharmacyId: { type: String, required: true, index: true },
    prescriptionId: { type: String, default: null },
    items: [{ name: { type: String, default: '' }, quantity: { type: Number, default: 1 }, price: { type: Number, default: 0 } }],
    deliveryAddress: { type: Object, default: null },
    status: { type: String, enum: ['requested','prescription-review','confirmed','packed','out-for-delivery','delivered','cancelled','refunded'], default: 'requested' },
    licensedReviewRequired: { type: Boolean, default: true },
    createdAt: { type: Date, default: Date.now }
})

const pharmacyOrderModel = mongoose.models.pharmacyOrder || mongoose.model('pharmacyOrder', pharmacyOrderSchema)
export default pharmacyOrderModel
