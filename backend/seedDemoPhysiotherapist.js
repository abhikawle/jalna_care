import mongoose from 'mongoose'
import bcrypt from 'bcrypt'
import { randomBytes } from 'node:crypto'
import 'dotenv/config'
import doctorModel from './models/doctorModel.js'

const uri = process.env.MONGODB_URI || process.env.MONGO_URI
const demoEmail = 'physio-demo@physiocare.invalid'

const seedDemoPhysiotherapist = async () => {
  if (!uri) {
    console.error('MONGODB_URI or MONGO_URI is required to seed the demo provider.')
    process.exitCode = 1
    return
  }

  try {
    await mongoose.connect(uri)
    const password = await bcrypt.hash(randomBytes(32).toString('hex'), 10)
    const demoProvider = await doctorModel.findOneAndUpdate(
      { email: demoEmail },
      {
        $set: {
          name: '          RehabSphere Booking Demo',
          email: demoEmail,
          password,
          image: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=900&q=80',
          speciality: 'Orthopedic Physiotherapy',
          degree: 'Demo qualification',
          experience: '5 Years',
          about: 'Fictional demo profile for testing appointment booking. Not a real physiotherapist and not available for treatment.',
          available: true,
          fees: 600,
          slots_booked: {},
          address: { line1: 'Demo Rehab Studio', line2: 'Pune, Maharashtra', city: 'Pune', district: 'Pune', taluka: 'Pune', village: 'Pune', state: 'Maharashtra', zipcode: '411001' },
          date: Date.now(),
          verificationStatus: 'verified',
          clinicName: 'Demo Rehab Studio',
          clinicLicenseNumber: 'DEMO-NOT-A-REAL-LICENSE',
          clinicAddress: { line1: 'Demo Rehab Studio', city: 'Pune', state: 'Maharashtra', zipcode: '411001' },
          phoneNumber: '',
          providerType: 'clinic',
          consultationModes: ['in-clinic', 'video', 'home-visit'],
          homeVisitAvailable: true,
          homeVisitFee: 0,
          serviceRadius: 15,
          latitude: 18.5204,
          longitude: 73.8567,
          sameDayAvailable: true,
          avgRating: 0,
          totalReviews: 0,
          reviews: [],
          isVerified: true,
          isDemo: true,
          verificationDate: new Date(),
          rejectionReason: ''
        }
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    )

    console.log(`Demo physiotherapist ready: ${demoProvider._id}`)
  } catch (error) {
    console.error('Demo provider seed failed:', error.message)
    process.exitCode = 1
  } finally {
    await mongoose.disconnect()
  }
}

seedDemoPhysiotherapist()