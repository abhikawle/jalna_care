import express from 'express'
import { getLocationHierarchy } from '../controllers/locationController.js'

const locationRouter = express.Router()

locationRouter.get('/hierarchy', getLocationHierarchy)

export default locationRouter