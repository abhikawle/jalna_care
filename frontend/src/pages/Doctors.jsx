import { useCallback, useContext, useEffect, useRef, useState } from 'react'
import axios from 'axios'
import { AppContext } from '../context/AppContextContext'
import { useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { specialityData } from '../assets/assets'
import PageHeader from '../components/PageHeader'
import DoctorCard from '../components/DoctorCard'

const normalizeSpeciality = (value = '') => value.toLowerCase().replace(/\s+/g, ' ').trim();
const legacyDistrictNames = {
  'chhatrapati sambhajinagar': ['aurangabad'],
  dharashiv: ['osmanabad'],
  ahilyanagar: ['ahmednagar']
}
const matchesDistrict = (doctor, district) => {
  const doctorDistrict = (doctor.district || doctor.address?.district || doctor.address?.city || '').toLowerCase()
  const selectedDistrict = district.toLowerCase()
  return doctorDistrict === selectedDistrict || (legacyDistrictNames[selectedDistrict] || []).includes(doctorDistrict)
}
const specialityOptions = specialityData.map(({ speciality }) => speciality)
const Doctors = () => {

  const { speciality } = useParams()
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const careNeed = searchParams.get('care') || (location.pathname === '/home-visit' ? 'home-visit' : '')
  const queryParam = searchParams.get('query') || ''
  const districtParam = searchParams.get('district') || searchParams.get('taluka') || 'All'
  const talukaParam = searchParams.get('taluka') || ''
  const consultationParam = searchParams.get('consultation')
  const nearbyRoute = location.pathname === '/nearby'
  const bookingMode = location.pathname === '/book-appointment'

  const [filterDoc, setFilterDoc] = useState([])
  const [nearbyDoctors, setNearbyDoctors] = useState([])
  const [generalPhysiotherapists, setGeneralPhysiotherapists] = useState([])
  const [showFilter, setShowFilter] = useState(false)
  const [sortBy, setSortBy] = useState('rating')
  const [searchTerm, setSearchTerm] = useState(queryParam)
  const [selectedDistrict, setSelectedDistrict] = useState(districtParam)
  const [selectedTaluka, setSelectedTaluka] = useState(talukaParam)
  const [consultationFilter, setConsultationFilter] = useState(['in-clinic', 'video', 'home-visit'].includes(consultationParam) ? consultationParam : careNeed === 'home-visit' ? 'home-visit' : 'all')
  const [genderFilter, setGenderFilter] = useState('all')
  const [languageFilter, setLanguageFilter] = useState('all')
  const [availabilityFilter, setAvailabilityFilter] = useState('all')
  const [minimumExperience, setMinimumExperience] = useState('')
  const [nearbyOnly, setNearbyOnly] = useState(false)
  const [patientLocation, setPatientLocation] = useState(null)
  const [nearbyLoading, setNearbyLoading] = useState(false)
  const [nearbyError, setNearbyError] = useState(false)
  const [locationMessage, setLocationMessage] = useState('')
  const autoLocationRequested = useRef(false)
  const navigate = useNavigate();

  const { doctors, districts, talukas, backendUrl, token } = useContext(AppContext)
  const displayedProviders = filterDoc

  const searchNearbyDoctors = useCallback(async () => {
    if (!patientLocation) return
    setNearbyLoading(true)
    setNearbyError(false)
    try {
      const { data } = await axios.post(`${backendUrl}/api/doctor/search`, {
        latitude: patientLocation.latitude,
        longitude: patientLocation.longitude,
        query: searchTerm.trim(),
        speciality: speciality || '',
        district: selectedDistrict === 'All' ? '' : selectedDistrict,
        taluka: selectedTaluka,
        gender: genderFilter === 'all' ? '' : genderFilter,
        language: languageFilter === 'all' ? '' : languageFilter,
        availability: availabilityFilter,
        minExperience: minimumExperience,
        homeVisitOnly: consultationFilter === 'home-visit' || careNeed === 'home-visit',
        clinicVisitOnly: consultationFilter === 'in-clinic',
        sortBy,
        page: 1,
        limit: 100
      }, { headers: { token } })
      if (!data.success) throw new Error(data.message || 'Nearby search failed.')
      setNearbyDoctors(data.providers || [])
      setLocationMessage(data.providers?.length
        ? `Found ${data.providers.length} physiotherapist${data.providers.length === 1 ? '' : 's'} within 15 km.`
        : 'No verified physiotherapists were found within 15 km.')
    } catch (error) {
      setNearbyDoctors([])
      setLocationMessage(error.response?.data?.message || error.message || 'Nearby search failed. Choose your district instead.')
      setNearbyError(true)
    } finally {
      setNearbyLoading(false)
    }
  }, [backendUrl, careNeed, consultationFilter, genderFilter, languageFilter, availabilityFilter, minimumExperience, patientLocation, searchTerm, selectedDistrict, selectedTaluka, sortBy, speciality, token])

  useEffect(() => {
    if (!nearbyOnly || !patientLocation) return undefined
    const timeoutId = window.setTimeout(searchNearbyDoctors, 250)
    return () => window.clearTimeout(timeoutId)
  }, [nearbyOnly, patientLocation, searchNearbyDoctors])

  const requestNearbyDoctors = useCallback(() => {
    if (!navigator.geolocation) {
      setLocationMessage('Live location is not supported. Choose your district instead.')
      setSortBy('rating')
      return
    }

    setNearbyOnly(false)
    setSortBy('distance')
    setPatientLocation(null)
    setNearbyDoctors([])
    setLocationMessage('Requesting your location...')
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
          setPatientLocation({ latitude: coords.latitude, longitude: coords.longitude })
          setNearbyOnly(true)
      },
      (error) => {
        setNearbyLoading(false)
        setSortBy('rating')
        const message = error.code === error.PERMISSION_DENIED
          ? 'Allow location access in your browser, or choose your district instead.'
          : error.code === error.TIMEOUT
            ? 'Location took too long. Please try again or choose your district.'
            : 'Live location is unavailable. Choose your district instead.'
        setLocationMessage(message)
      },
      { enableHighAccuracy: false, maximumAge: 300000, timeout: 20000 }
    )
  }, [])

  useEffect(() => {
    if ((searchParams.get('nearby') === '1' || nearbyRoute) && !autoLocationRequested.current) {
      autoLocationRequested.current = true
      requestNearbyDoctors()
    } else if (searchParams.get('nearby') !== '1' && !nearbyRoute) {
      autoLocationRequested.current = false
    }
  }, [nearbyRoute, requestNearbyDoctors, searchParams])

  const applyFilter = useCallback(() => {
    const sourceDoctors = nearbyOnly ? nearbyDoctors : doctors
    let filtered = []

    let selectedSpeciality = speciality ? normalizeSpeciality(speciality) : ''
    if (careNeed) {
      const careMap = {
        fever: 'general physician',
        'skin concern': 'dermatologist',
        'women health': 'gynecologist',
        'baby care': 'pediatricians',
        'child care': 'pediatricians',
        'stomach': 'gastroenterologist',
        'digestion': 'gastroenterologist',
        'neurological': 'neurologist',
        'headache': 'neurologist'
      }
      const mapped = careMap[careNeed.toLowerCase()] || ''
      if (mapped) selectedSpeciality = mapped
    }
    
    if (selectedSpeciality) {
      filtered = sourceDoctors.filter(doc => normalizeSpeciality(doc.speciality) === selectedSpeciality || (selectedSpeciality === 'general physician' && normalizeSpeciality(doc.speciality) === 'general practitioner'))
    } else {
      filtered = sourceDoctors
    }

    if (searchTerm.trim()) {
      const query = searchTerm.trim().toLowerCase()
      filtered = filtered.filter((doc) => {
        const haystack = [
          doc.name,
          doc.speciality,
          doc.clinicName,
          doc.clinicAddress?.line1,
          doc.clinicAddress?.line2,
          doc.address?.line1,
          doc.address?.line2,
          doc.address?.city,
          doc.clinicAddress?.city,
        ].filter(Boolean).join(' ').toLowerCase()
        return haystack.includes(query)
      })
    }

    if (selectedDistrict !== 'All') {
      filtered = filtered.filter((doc) => matchesDistrict(doc, selectedDistrict))
    }

    if (selectedTaluka) {
      filtered = filtered.filter((doc) => (doc.taluka || doc.address?.taluka || '').toLowerCase() === selectedTaluka.toLowerCase())
    }

    if (consultationFilter === 'same-day') {
      filtered = filtered.filter((doc) => doc.sameDayAvailable || (doc.consultationModes || []).includes('same-day'))
    }

    if (consultationFilter === 'video') {
      filtered = filtered.filter((doc) => (doc.consultationModes || []).includes('video'))
    }

    if (consultationFilter === 'in-clinic') {
      filtered = filtered.filter((doc) => (doc.consultationModes || []).includes('in-clinic'))
    }

    if (consultationFilter === 'home-visit') {
      filtered = filtered.filter((doc) => doc.homeVisitAvailable === true)
    }

    if (genderFilter !== 'all') {
      filtered = filtered.filter((doc) => doc.gender === genderFilter)
    }
    if (languageFilter !== 'all') {
      filtered = filtered.filter((doc) => (doc.languages || []).includes(languageFilter))
    }
    if (availabilityFilter === 'available') {
      filtered = filtered.filter((doc) => doc.available !== false)
    }

    if (minimumExperience !== '') {
      filtered = filtered.filter((doc) => (Number.parseInt(doc.experience, 10) || 0) >= Number(minimumExperience))
    }

    if (careNeed === 'home-visit') {
      filtered = filtered.filter((doc) => doc.homeVisitAvailable === true)
    }

    // Apply sorting
    if (nearbyOnly) {
      filtered.sort((a, b) => (a.distanceMeters ?? Number.POSITIVE_INFINITY) - (b.distanceMeters ?? Number.POSITIVE_INFINITY))
    } else if (sortBy === 'rating') {
      filtered.sort((a, b) => (b.avgRating || 0) - (a.avgRating || 0))
    } else if (sortBy === 'fee-low') {
      filtered.sort((a, b) => a.fees - b.fees)
    } else if (sortBy === 'fee-high') {
      filtered.sort((a, b) => b.fees - a.fees)
    } else if (sortBy === 'experience') {
      filtered.sort((a, b) => {
        const expA = parseInt(a.experience) || 0
        const expB = parseInt(b.experience) || 0
        return expB - expA
      })
    }

    setFilterDoc(filtered)
    if (nearbyOnly && !nearbyError) {
      setLocationMessage(filtered.length > 0
        ? `Found ${filtered.length} physiotherapist${filtered.length === 1 ? '' : 's'} within 15 km.`
        : 'No physiotherapists matched your filters within 15 km. Try district or taluka search.')
    }
    const generalProviders = selectedSpeciality && filtered.length === 0
      ? sourceDoctors.filter((doc) => {
        const generalPhysio = ['physiotherapist', 'physiotherapy', 'physio'].includes(normalizeSpeciality(doc.speciality))
        const districtMatches = selectedDistrict === 'All' || matchesDistrict(doc, selectedDistrict)
        const talukaMatches = !selectedTaluka || (doc.taluka || doc.address?.taluka || '').toLowerCase() === selectedTaluka.toLowerCase()
        const query = searchTerm.trim().toLowerCase()
        const queryMatches = !query || [doc.name, doc.speciality, doc.clinicName, doc.address?.city].filter(Boolean).join(' ').toLowerCase().includes(query)
        const consultationMatches = consultationFilter === 'all' || (doc.consultationModes || []).includes(consultationFilter) || (consultationFilter === 'same-day' && doc.sameDayAvailable)
        const homeVisitMatches = careNeed !== 'home-visit' && consultationFilter !== 'home-visit' || doc.homeVisitAvailable === true
        const genderMatches = genderFilter === 'all' || doc.gender === genderFilter
        const experienceMatches = minimumExperience === '' || (Number.parseInt(doc.experience, 10) || 0) >= Number(minimumExperience)
        return generalPhysio && districtMatches && talukaMatches && queryMatches && consultationMatches && homeVisitMatches && genderMatches && experienceMatches
      })
      : []
    setGeneralPhysiotherapists(generalProviders)
  }, [careNeed, consultationFilter, doctors, genderFilter, languageFilter, availabilityFilter, minimumExperience, nearbyDoctors, nearbyError, nearbyOnly, searchTerm, selectedDistrict, selectedTaluka, sortBy, speciality])

  useEffect(() => {
    applyFilter()
  }, [applyFilter])

  return (
    <div className='space-y-5'>
      <PageHeader title={bookingMode ? 'Choose a physiotherapist' : nearbyRoute ? 'Nearby physiotherapists' : careNeed === 'home-visit' ? 'Physiotherapists offering home visits' : 'Find a physiotherapist'} description={nearbyRoute ? 'Allow location access when prompted to find verified providers within 15 km. Your location is used only for this search.' : 'Browse verified providers across Maharashtra by specialty, location, and visit type.'} action={<button onClick={requestNearbyDoctors} disabled={nearbyLoading} className='flex min-h-11 items-center justify-center rounded-xl bg-primary px-4 text-sm font-semibold text-white disabled:opacity-60'>{nearbyLoading ? 'Searching nearby…' : 'Find Near Me'}</button>} />
      {locationMessage && <p role='status' className='rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900'>{locationMessage}</p>}
      <div className='flex flex-col items-start gap-5 lg:flex-row'>
        <button onClick={() => setShowFilter(!showFilter)} className={`min-h-10 rounded-xl border px-4 text-sm font-semibold transition-all lg:hidden ${showFilter ? 'border-primary bg-primary text-white' : 'border-slate-200 bg-white text-slate-700'}`}>Filters</button>
        
        <div className={`w-full flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 text-sm text-slate-600 shadow-sm lg:sticky lg:top-24 lg:flex lg:w-64 lg:shrink-0 lg:self-start ${showFilter ? 'flex' : 'hidden'}`}>
          <div>
            <p className='font-semibold mb-2 text-gray-700'>Search</p>
            <input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder='Physiotherapist, clinic or service'
              className='min-h-10 w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-primary'
            />
          </div>

          <div>
            <p className='font-semibold mb-2 text-gray-700'>Speciality</p>
            <div className='max-h-40 space-y-1 overflow-y-auto'>{specialityOptions.map((option) => <button type='button' key={option} onClick={() => normalizeSpeciality(speciality) === normalizeSpeciality(option) ? navigate('/doctors') : navigate(`/doctors/${encodeURIComponent(option)}`)} className={`w-full rounded-lg border px-3 py-2 text-left transition-all ${normalizeSpeciality(speciality) === normalizeSpeciality(option) ? 'border-blue-100 bg-blue-50 text-primary' : 'border-transparent hover:bg-slate-50'}`}>{option}</button>)}</div>
          </div>

          <div>
            <p className='font-semibold mb-2 text-gray-700'>District</p>
            <select value={selectedDistrict} onChange={(e) => { setSelectedDistrict(e.target.value); setSelectedTaluka('') }} className='min-h-10 w-full rounded-xl border border-slate-200 px-3 py-2'>
              <option value='All'>All Maharashtra districts</option>
              {districts.map((district) => (
                <option key={district._id} value={district.name}>{district.name}</option>
              ))}
            </select>
            <p className='mt-2 max-w-xs text-xs text-gray-500'>Choose your district to see physiotherapists serving your area.</p>
            <label className='mt-3 block'><span className='mb-2 block font-semibold text-gray-700'>Taluka</span><select value={selectedTaluka} onChange={(event) => setSelectedTaluka(event.target.value)} disabled={selectedDistrict === 'All'} className='min-h-10 w-full rounded-xl border border-slate-200 px-3 py-2'><option value=''>All talukas</option>{talukas.filter((item) => districts.find((district) => district.name === selectedDistrict)?._id === item.districtId).map((item) => <option key={item._id} value={item.name}>{item.name}</option>)}</select></label>
            {nearbyOnly && <button onClick={() => { setNearbyOnly(false); setPatientLocation(null); setNearbyDoctors([]); setLocationMessage('') }} className='mt-2 block text-xs text-emerald-800'>Show all physiotherapists</button>}
          </div>
          
          <div>
            <p className='font-semibold mb-2 text-gray-700'>Consultation</p>
            <select value={consultationFilter} onChange={(e) => setConsultationFilter(e.target.value)} className='min-h-10 w-full rounded-xl border border-slate-200 px-3 py-2'>
              <option value='all'>All consultations</option>
              <option value='in-clinic'>In Clinic</option>
              <option value='video'>Video consults</option>
              <option value='home-visit'>Home visits</option>
            </select>
          </div>

          <div>
            <p className='font-semibold mb-2 text-gray-700'>Provider gender</p>
            <select value={genderFilter} onChange={(event) => setGenderFilter(event.target.value)} className='min-h-10 w-full rounded-xl border border-slate-200 px-3 py-2'>
              <option value='all'>Any gender</option>
              <option value='female'>Female</option>
              <option value='male'>Male</option>
            </select>
          </div>

          <div>
            <p className='font-semibold mb-2 text-gray-700'>Experience</p>
            <select value={minimumExperience} onChange={(event) => setMinimumExperience(event.target.value)} className='min-h-10 w-full rounded-xl border border-slate-200 px-3 py-2'>
              <option value=''>Any experience</option>
              <option value='3'>3+ years</option>
              <option value='5'>5+ years</option>
              <option value='10'>10+ years</option>
            </select>
          </div>

          <div>
            <p className='font-semibold mb-2 text-gray-700'>Language</p>
            <select value={languageFilter} onChange={(event) => setLanguageFilter(event.target.value)} className='min-h-10 w-full rounded-xl border border-slate-200 px-3 py-2'>
              <option value='all'>All languages</option>
              <option value='Marathi'>Marathi</option>
              <option value='Hindi'>Hindi</option>
              <option value='English'>English</option>
            </select>
          </div>

          <div>
            <p className='font-semibold mb-2 text-gray-700'>Availability</p>
            <select value={availabilityFilter} onChange={(event) => setAvailabilityFilter(event.target.value)} className='min-h-10 w-full rounded-xl border border-slate-200 px-3 py-2'>
              <option value='all'>Any availability</option>
              <option value='available'>Available now</option>
            </select>
          </div>

          <div>
            <p className='font-semibold mb-2 text-gray-700'>Sort By</p>
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className='min-h-10 w-full rounded-xl border border-slate-200 px-3 py-2'>
              <option value="rating">Top Rated</option>
              <option value="distance">Distance (nearest first)</option>
              <option value="fee-low">Fee: Low to High</option>
              <option value="fee-high">Fee: High to Low</option>
              <option value="experience">Most Experienced</option>
              <option value="availability">Available first</option>
            </select>
          </div>

          <button
            onClick={() => {
              setSearchTerm('')
              setSelectedDistrict('All')
              setSelectedTaluka('')
              setConsultationFilter('all')
              setGenderFilter('all')
              setLanguageFilter('all')
              setAvailabilityFilter('all')
              setMinimumExperience('')
              setNearbyDoctors([])
              setNearbyOnly(false)
              setPatientLocation(null)
              setNearbyError(false)
              setSortBy('rating')
              navigate('/doctors')
            }}
            className='min-h-10 rounded-xl border border-slate-200 px-3 py-2 text-left font-medium text-slate-700 hover:bg-slate-50'
          >
            Reset filters
          </button>
        </div>
        
        <div className='grid w-full grid-cols-1 gap-4 md:grid-cols-2 2xl:grid-cols-3'>
          {nearbyLoading && <div className='col-span-full rounded-2xl border border-border bg-white p-8 text-center text-textMuted' role='status'>Searching for verified physiotherapists within 15 km…</div>}
          {!nearbyLoading && displayedProviders.length === 0 ? (
            <div className='col-span-full rounded-2xl border border-dashed border-border bg-background p-8 text-center text-textMuted'>
              <p>{nearbyOnly ? 'No physiotherapists matched your filters within 15 km.' : 'No providers match these filters yet.'}</p>
              {generalPhysiotherapists.length > 0 ? <>
                <p className='mt-2 font-medium text-slate-800'>These physiotherapists have not listed a specific specialty:</p>
                <div className='mt-4 grid gap-3 text-left sm:grid-cols-2'>{generalPhysiotherapists.map((provider) => <DoctorCard key={provider._id} doctor={provider} />)}</div>
              </> : <p className='mt-2'>Try another district, specialty, or search term.</p>}
            </div>
          ) : !nearbyLoading && displayedProviders.map((item, index) => (
            <DoctorCard key={item._id || index} doctor={item} />
          ))}
        </div>
      </div>
    </div>
  )
}

export default Doctors