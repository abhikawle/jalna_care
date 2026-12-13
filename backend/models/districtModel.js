import mongoose from 'mongoose'

const districtSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true, trim: true },
  state: { type: String, default: 'Maharashtra', required: true },
}, { timestamps: true })

const districtModel = mongoose.models.district || mongoose.model('district', districtSchema, 'districts')
export default districtModel