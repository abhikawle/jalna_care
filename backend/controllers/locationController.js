import districtModel from '../models/districtModel.js'
import talukaModel from '../models/talukaModel.js'
import { MAHARASHTRA_LOCATIONS } from '../data/maharashtraLocations.js'

let locationSeedPromise

const seedLocationsIfNeeded = async () => {
  const [districtCount, talukaCount] = await Promise.all([
    districtModel.countDocuments({ state: 'Maharashtra' }),
    talukaModel.countDocuments(),
  ])
  const expectedTalukaCount = MAHARASHTRA_LOCATIONS.reduce((total, item) => total + item.talukas.length, 0)
  if (districtCount >= MAHARASHTRA_LOCATIONS.length && talukaCount >= expectedTalukaCount) return

  await districtModel.bulkWrite(MAHARASHTRA_LOCATIONS.map(({ district }) => ({
    updateOne: {
      filter: { name: district },
      update: { $setOnInsert: { name: district, state: 'Maharashtra' } },
      upsert: true,
    },
  })))

  const districts = await districtModel.find({ state: 'Maharashtra' }).select('_id name')
  const districtIds = new Map(districts.map(({ _id, name }) => [name, _id]))
  const talukaOperations = MAHARASHTRA_LOCATIONS.flatMap(({ district, talukas }) => talukas.map((name) => ({
    updateOne: {
      filter: { districtId: districtIds.get(district), name },
      update: { $setOnInsert: { districtId: districtIds.get(district), name } },
      upsert: true,
    },
  })))
  await talukaModel.bulkWrite(talukaOperations)
}

export const getLocationHierarchy = async (req, res) => {
  try {
    if (!locationSeedPromise) {
      locationSeedPromise = seedLocationsIfNeeded().catch((error) => {
        locationSeedPromise = null
        throw error
      })
    }
    await locationSeedPromise
    const [districts, talukas] = await Promise.all([
      districtModel.find({ state: 'Maharashtra' }).select('_id name').sort({ name: 1 }),
      talukaModel.find({}).select('_id name districtId').sort({ name: 1 }),
    ])
    return res.json({ success: true, districts, talukas })
  } catch (error) {
    console.error('Unable to load Maharashtra locations:', error)
    return res.status(500).json({ success: false, message: 'Unable to load locations.' })
  }
}