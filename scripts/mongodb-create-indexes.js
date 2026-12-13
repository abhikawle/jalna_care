import 'dotenv/config'
import mongoose from 'mongoose'

import doctorModel from '../backend/models/doctorModel.js'
import appointmentModel from '../backend/models/appointmentModel.js'
import slotModel from '../backend/models/slotModel.js'
import userModel from '../backend/models/userModel.js'
import notificationModel from '../backend/models/notificationModel.js'
import professionalDocumentModel from '../backend/models/professionalDocumentModel.js'
import safetyReportModel from '../backend/models/safetyReportModel.js'
import supportTicketModel from '../backend/models/supportTicketModel.js'
import treatmentRecordModel from '../backend/models/treatmentRecordModel.js'
import auditLogModel from '../backend/models/auditLogModel.js'

const uri = process.env.MONGODB_URI || process.env.MONGO_URI
if (!uri) {
    console.error('MONGODB_URI or MONGO_URI is required.')
    process.exit(1)
}

await mongoose.connect(uri)

const models = [
    doctorModel,
    appointmentModel,
    slotModel,
    userModel,
    notificationModel,
    professionalDocumentModel,
    safetyReportModel,
    supportTicketModel,
    treatmentRecordModel,
    auditLogModel
]

for (const model of models) {
    await model.syncIndexes()
    console.log(`Synced indexes: ${model.modelName}`)
}

await mongoose.disconnect()
