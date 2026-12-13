import mongoose from 'mongoose'

const talukaSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  districtId: { type: mongoose.Schema.Types.ObjectId, ref: 'district', required: true },
}, { timestamps: true })

talukaSchema.index({ districtId: 1, name: 1 }, { unique: true })

const talukaModel = mongoose.models.taluka || mongoose.model('taluka', talukaSchema, 'talukas')
export default talukaModel