import { useCallback, useContext, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { AppContext } from '../context/AppContextContext'
import { assets } from '../assets/assets'
import RelatedDoctors from '../components/RelatedDoctors'
import axios from 'axios'
import { toast } from 'react-toastify'
import { useTranslation } from 'react-i18next'
import PageHeader from '../components/PageHeader'

const Appointment = () => {

    const { docId } = useParams()
    const { doctors, currencySymbol, backendUrl, token, getDoctosData, districts, talukas } = useContext(AppContext)
    const daysOfWeek = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT']

    const [docInfo, setDocInfo] = useState(false)
    const [docSlots, setDocSlots] = useState([])
    const [slotIndex, setSlotIndex] = useState(0)
    const [slotTime, setSlotTime] = useState('')
    const [consultationType, setConsultationType] = useState('in-clinic')
    const [patientAddress, setPatientAddress] = useState({ line1: '', district: '', taluka: '', village: '', zipcode: '', latitude: '', longitude: '' })
    const [familyMember, setFamilyMember] = useState({ name: '', relationship: '', phone: '', age: '' })
    const [savedAddresses, setSavedAddresses] = useState([])
    const [familyProfiles, setFamilyProfiles] = useState([])
    const [selectedSavedAddressId, setSelectedSavedAddressId] = useState('')
    const [selectedFamilyMemberId, setSelectedFamilyMemberId] = useState('')
    const [healthConcern, setHealthConcern] = useState('')
    const [landmark, setLandmark] = useState('')
    const [visitInstructions, setVisitInstructions] = useState('')
    const [treatmentType, setTreatmentType] = useState('')
    const [treatmentDurationMinutes, setTreatmentDurationMinutes] = useState(30)
    const [slotsLoading, setSlotsLoading] = useState(false)
    const [bookingLoading, setBookingLoading] = useState(false)
    const [reviews, setReviews] = useState([])
    const [reviewRating, setReviewRating] = useState(5)
    const [reviewComment, setReviewComment] = useState('')
    const [bookingStep, setBookingStep] = useState(1)
    const [confirmedAppointment, setConfirmedAppointment] = useState(null)
    const { t } = useTranslation()

    const navigate = useNavigate()

    useEffect(() => {
        if (!token) return
        Promise.all([
            axios.get(`${backendUrl}/api/patient/addresses`, { headers: { token } }),
            axios.get(`${backendUrl}/api/patient/family`, { headers: { token } })
        ]).then(([addressResponse, familyResponse]) => {
            setSavedAddresses(addressResponse.data.addresses || [])
            setFamilyProfiles(familyResponse.data.familyMembers || [])
        }).catch(() => {
            setSavedAddresses([])
            setFamilyProfiles([])
        })
    }, [backendUrl, token])

    const fetchDocInfo = useCallback(async () => {
        const docInfo = doctors.find((doc) => doc._id === docId)
        setDocInfo(docInfo)
        const consultationModes = docInfo?.consultationModes || []
        setConsultationType(consultationModes.includes('in-clinic')
            ? 'in-clinic'
            : docInfo?.homeVisitAvailable
                ? 'home-visit'
                : consultationModes.includes('video')
                    ? 'video'
                    : docInfo?.sameDayAvailable
                        ? 'same-day'
                        : 'in-clinic')
    }, [doctors, docId])

    const getDoctorReviews = useCallback(async () => {
        try {
            const { data } = await axios.post(backendUrl + '/api/review/get-doctor-reviews', { docId })
            if (data.success) {
                setReviews(data.reviews || [])
            }
        } catch (error) {
            console.log(error)
        }
    }, [backendUrl, docId])

    const submitReview = async () => {
        if (!token) {
            toast.warning('Login to leave a review')
            return navigate('/login')
        }

        try {
            const { data } = await axios.post(
                backendUrl + '/api/user/add-review',
                { userId: JSON.parse(localStorage.getItem('userData') || '{}')._id || '', docId, rating: reviewRating, comment: reviewComment },
                { headers: { token } }
            )

            if (data.success) {
                toast.success(data.message)
                setReviewComment('')
                setReviewRating(5)
                await getDoctorReviews()
                if (doctors.length > 0) {
                    getDoctosData()
                }
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            console.log(error)
            toast.error(error.message)
        }
    }

    const getAvailableSolts = useCallback(async () => {
        if (!docInfo) return
        setSlotsLoading(true)
        setDocSlots([])
        setSlotTime('')
        const slotConsultationType = consultationType === 'video'
            ? 'video'
            : consultationType === 'same-day'
                ? 'same-day'
                : 'in-clinic'

        try {
            const { data } = await axios.post(`${backendUrl}/api/slot/available`, {
                docId,
                consultationType: slotConsultationType
            })
            if (!data.success) throw new Error(data.message || 'Unable to load appointment slots.')

            const today = new Date()
            today.setHours(0, 0, 0, 0)
            const groupedSlots = new Map()
            for (const slot of data.slots || []) {
                const [year, month, day] = slot.date.split('-').map(Number)
                const datetime = new Date(year, month - 1, day)
                if (Number.isNaN(datetime.getTime()) || datetime < today) continue
                const slotsForDate = groupedSlots.get(slot.date) || []
                slotsForDate.push({ id: slot._id, slotDate: slot.date, datetime, time: slot.time })
                groupedSlots.set(slot.date, slotsForDate)
            }
            setDocSlots(Array.from(groupedSlots.values()))
            setSlotIndex(0)
        } catch (error) {
            toast.error(error.response?.data?.message || error.message || 'Unable to load appointment slots.')
        } finally {
            setSlotsLoading(false)
        }
    }, [backendUrl, consultationType, docId, docInfo])

    const bookAppointment = async () => {

        if (!token) {
            toast.warning('Login to book appointment')
            return navigate('/login')
        }

        const selectedSlot = docSlots[slotIndex]?.find((slot) => slot.time === slotTime)
        if (!selectedSlot) {
            toast.warning('Choose an available appointment time first.')
            return
        }
        if (bookingLoading) return
        const slotDate = selectedSlot.slotDate
        const isUrgent = consultationType === 'same-day'

        try {
            setBookingLoading(true)
            const { data } = await axios.post(backendUrl + '/api/user/book-appointment', {
                docId,
                slotDate,
                slotTime,
                consultationType,
                isUrgent,
                patientAddress: consultationType === 'home-visit' ? patientAddress : null,
                familyMember: familyMember.name ? familyMember : null,
                healthConcern,
                landmark,
                visitInstructions,
                treatmentType,
                treatmentDurationMinutes,
                travelCharge: 0,
                additionalCharges: 0
            }, { headers: { token } })
            if (data.success) {
                toast.success(data.message)
                setConfirmedAppointment({ ...data, slotDate, slotTime, consultationType })
                getDoctosData()
            } else {
                toast.error(data.message)
                if (data.message?.toLowerCase().includes('slot')) await getAvailableSolts()
            }

        } catch (error) {
            console.log(error)
            toast.error(error.response?.data?.message || error.message || 'Unable to submit this appointment request.')
            if (error.response?.status === 409) await getAvailableSolts()
        } finally {
            setBookingLoading(false)
        }

    }

    useEffect(() => {
        if (doctors.length > 0) {
            fetchDocInfo()
        }
    }, [doctors, docId, fetchDocInfo])

    useEffect(() => {
        if (docInfo) {
            getAvailableSolts()
            getDoctorReviews()
        }
    }, [docInfo, getAvailableSolts, getDoctorReviews])

    return docInfo ? (
        <div className='space-y-5'>
            <PageHeader title={`Dr. ${docInfo.name}`} description={`${docInfo.degree || 'Physiotherapist'} · ${docInfo.speciality || 'Physiotherapy'}`} action={<span className='text-sm font-semibold text-slate-700'>Appointment fee: {currencySymbol}{docInfo.fees}</span>} />

            <div className='mb-6 rounded-2xl border border-emerald-100 bg-emerald-50 p-4'>
                <div className='flex items-center justify-between text-xs font-semibold text-emerald-800'>
                    {[t('chooseSpeciality'), t('chooseDoctor'), t('chooseDateTime'), t('confirm')].map((label, index) => <span key={label} className={bookingStep >= index + 1 ? 'text-emerald-800' : 'text-slate-400'}>{t('step')} {index + 1}<br />{label}</span>)}
                </div>
                <div className='mt-3 h-2 overflow-hidden rounded-full bg-emerald-100'><div className='h-full rounded-full bg-emerald-700 transition-all' style={{ width: `${bookingStep * 25}%` }} /></div>
            </div>

            {confirmedAppointment && <div className='mb-6 rounded-3xl border border-green-200 bg-green-50 p-6 text-green-900'>
                <p className='text-2xl font-bold'>{t('appointmentConfirmed')}</p>
                <div className='mt-4 grid gap-2 text-sm sm:grid-cols-2'><p><b>{t('appointmentId')}:</b> {confirmedAppointment.appointmentId}</p><p><b>{t('doctor')}:</b> {docInfo.name}</p><p><b>{t('date')}:</b> {confirmedAppointment.slotDate}</p><p><b>{t('time')}:</b> {confirmedAppointment.slotTime}</p><p><b>{t('consultationType')}:</b> {confirmedAppointment.consultationType}</p></div>
                <div className='mt-5 flex flex-wrap gap-3'><a href={`tel:${docInfo.phoneNumber || ''}`} className='rounded-xl bg-green-700 px-4 py-3 font-semibold text-white'>{t('callDoctor')}</a><a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(docInfo.clinicAddress?.line1 || '')}`} target='_blank' rel='noreferrer' className='rounded-xl border border-green-700 px-4 py-3 font-semibold text-green-800'>{t('directions')}</a><button onClick={() => navigate('/my-appointments')} className='rounded-xl border border-green-700 px-4 py-3 font-semibold text-green-800'>{t('myAppointments')}</button></div>
            </div>}

            {/* ---------- Doctor Details ----------- */}
            <div className='flex flex-col sm:flex-row gap-4'>
                <div>
                    <img className='bg-primary w-full sm:max-w-72 rounded-lg' src={docInfo.image} alt="" />
                </div>

                <div className='flex-1 border border-[#ADADAD] rounded-lg p-8 py-7 bg-white mx-2 sm:mx-0 mt-[-80px] sm:mt-0'>

                    {/* ----- Doc Info : name, degree, experience ----- */}

                    <div className='flex items-center justify-between mb-3'>
                        <p className='flex items-center gap-2 text-3xl font-medium text-gray-700'>{docInfo.name} <img className='w-5' src={assets.verified_icon} alt="" /></p>
                        {docInfo.isDemo ? (
                            <span className='bg-amber-100 text-amber-800 text-sm font-semibold px-3 py-1.5 rounded'>Demo provider · payment disabled</span>
                        ) : docInfo.isVerified && (
                            <span className='bg-green-100 text-green-700 text-sm font-semibold px-3 py-1.5 rounded'>✓ RehabSphere Verified</span>
                        )}
                    </div>
                    <div className='flex items-center gap-2 mt-1 text-gray-600'>
                        <p>{docInfo.degree} - {docInfo.speciality}</p>
                        <button className='py-0.5 px-2 border text-xs rounded-full'>{docInfo.experience}</button>
                    </div>

                    <p className='mt-3 text-sm text-gray-600'>{docInfo.address?.city || docInfo.address?.taluka || 'Maharashtra'} · {docInfo.address?.village || 'Locality'}</p>

                    {/* Rating display */}
                    {docInfo.avgRating > 0 && (
                        <p className='text-sm text-gray-600 mt-2'>⭐ {docInfo.avgRating.toFixed(1)} rating ({docInfo.totalReviews} patients)</p>
                    )}

                    <div className='mt-4 rounded-xl border border-border bg-background p-4'>
                        <p className='text-sm font-semibold text-textPrimary'>Patient feedback</p>
                        {reviews.length > 0 ? (
                            <div className='mt-3 space-y-3'>
                                {reviews.slice(0, 3).map((item, index) => (
                                    <div key={index} className='rounded-lg bg-white p-3 shadow-sm'>
                                        <div className='flex items-center justify-between'>
                                            <p className='text-sm font-medium text-gray-700'>{item.userName || 'Patient'}</p>
                                            <p className='text-xs text-textMuted'>⭐ {item.rating}/5</p>
                                        </div>
                                        {item.comment && <p className='mt-2 text-xs text-gray-600'>{item.comment}</p>}
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className='mt-3 text-xs text-gray-500'>No patient reviews yet. Be the first to share feedback.</p>
                        )}
                    </div>

                    {/* ----- Doc About ----- */}
                    <div>
                        <p className='flex items-center gap-1 text-sm font-medium text-textPrimary mt-3'>About <img className='w-3' src={assets.info_icon} alt="" /></p>
                        <p className='text-sm text-gray-600 max-w-[700px] mt-1'>{docInfo.about}</p>
                    </div>

                    <p className='text-gray-600 font-medium mt-4'>Appointment fee: <span className='text-gray-800'>{currencySymbol}{docInfo.fees}</span> </p>
                </div>
            </div>

            {docInfo.isDemo && <p className='mt-4 rounded border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900'>Demo booking: appointments are saved for testing, but payment is disabled for this profile.</p>}

            {/* Booking slots */}
            <div className='sm:ml-72 sm:pl-4 mt-8 font-medium text-[#565656]'>
                {!token && <div className='mb-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center'>
                    <p className='text-lg font-bold text-slate-900'>Register or login to book this physiotherapist</p>
                    <p className='mt-2 text-sm text-slate-600'>You can view provider details without an account, but an account is required to reserve an appointment.</p>
                    <button onClick={() => navigate('/login')} className='mt-5 min-h-12 rounded-xl bg-primary px-6 font-semibold text-white'>Register / Login</button>
                </div>}
                {token && <>
                {bookingStep === 1 && <div className='mb-6 rounded-2xl border border-emerald-100 bg-white p-5'><p className='text-lg font-bold text-slate-900'>{t('chooseSpeciality')}</p><p className='mt-2 text-slate-600'>{docInfo.speciality}</p><button onClick={() => setBookingStep(2)} className='mt-5 min-h-12 rounded-xl bg-primary px-6 font-semibold text-white'>{t('next')}</button></div>}
                {bookingStep === 2 && <div className='mb-6 rounded-2xl border border-emerald-100 bg-white p-5'><p className='text-lg font-bold text-slate-900'>{t('chooseDoctor')}</p><p className='mt-2 text-slate-600'>{docInfo.name} · {docInfo.degree}</p><div className='mt-5 flex gap-3'><button onClick={() => setBookingStep(1)} className='min-h-12 rounded-xl border border-slate-300 px-6 font-semibold text-slate-700'>{t('back')}</button><button onClick={() => setBookingStep(3)} className='min-h-12 rounded-xl bg-primary px-6 font-semibold text-white'>{t('next')}</button></div></div>}
                {bookingStep >= 3 && <>
                
                {/* Consultation Type Selection */}
                <div className='mb-6 p-5 border border-border rounded-xl bg-background'>
                    <p className='font-semibold text-textPrimary mb-3'>How would you like to consult?</p>
                    <div className='grid grid-cols-1 sm:grid-cols-3 gap-3'>
                        {docInfo.consultationModes && docInfo.consultationModes.includes('in-clinic') && (
                            <button
                                onClick={() => setConsultationType('in-clinic')}
                                className={`p-4 rounded-lg border-2 text-center transition ${
                                    consultationType === 'in-clinic'
                                        ? 'border-primary bg-primary/5 text-primary'
                                        : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
                                }`}
                            >
                                <p className='text-lg font-semibold'>🏥</p>
                                <p className='text-sm font-medium mt-1'>In-Clinic</p>
                                <p className='text-xs text-gray-500 mt-1'>Visit in person</p>
                            </button>
                        )}
                        {docInfo.consultationModes && docInfo.consultationModes.includes('video') && (
                            <button
                                onClick={() => setConsultationType('video')}
                                className={`p-4 rounded-lg border-2 text-center transition ${
                                    consultationType === 'video'
                                        ? 'border-primary bg-primary/5 text-primary'
                                        : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
                                }`}
                            >
                                <p className='text-lg font-semibold'>📱</p>
                                <p className='text-sm font-medium mt-1'>Video Call</p>
                                <p className='text-xs text-gray-500 mt-1'>Consult from home</p>
                            </button>
                        )}
                        {docInfo.homeVisitAvailable && (
                            <button onClick={() => setConsultationType('home-visit')} className={`p-4 rounded-lg border-2 text-center transition ${consultationType === 'home-visit' ? 'border-emerald-700 bg-emerald-50 text-emerald-900' : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'}`}>
                                <p className='text-lg font-semibold'>Home</p><p className='text-sm font-medium mt-1'>Home Visit</p><p className='text-xs text-gray-500 mt-1'>+ ₹{docInfo.homeVisitFee || 0}</p>
                            </button>
                        )}
                        {docInfo.sameDayAvailable && (
                            <button
                                onClick={() => setConsultationType('same-day')}
                                className={`p-4 rounded-lg border-2 text-center transition relative ${
                                    consultationType === 'same-day'
                                        ? 'border-orange-500 bg-orange-50 text-orange-700'
                                        : 'border-orange-200 bg-orange-50 text-gray-700 hover:border-orange-300'
                                }`}
                            >
                                <p className='absolute top-2 right-2 text-xs font-bold text-orange-600 bg-orange-200 px-2 py-1 rounded'>URGENT</p>
                                <p className='text-lg font-semibold'>⚡</p>
                                <p className='text-sm font-medium mt-1'>Same-Day</p>
                                <p className='text-xs text-gray-600 mt-1'>Fast appointment today</p>
                            </button>
                        )}
                    </div>
                </div>

                {consultationType === 'home-visit' && <div className='mb-6 p-5 border border-emerald-200 rounded-xl bg-emerald-50'>
                    <p className='font-semibold text-emerald-900 mb-3'>Patient address for home visit</p>
                    {savedAddresses.length > 0 && <label className='mb-3 block text-sm font-semibold text-slate-700'>Use saved address<select value={selectedSavedAddressId} onChange={(event) => {
                        const addressId = event.target.value
                        setSelectedSavedAddressId(addressId)
                        const selected = savedAddresses.find((item) => item._id === addressId)
                        if (selected) setPatientAddress({
                            line1: selected.line1 || '',
                            district: selected.city || '',
                            taluka: selected.taluka || '',
                            village: selected.village || '',
                            zipcode: selected.zipcode || '',
                            latitude: selected.latitude ?? '',
                            longitude: selected.longitude ?? ''
                        })
                    }} className='field'><option value=''>Enter a new address</option>{savedAddresses.map((item) => <option key={item._id} value={item._id}>{item.label} · {item.line1}</option>)}</select></label>}
                    <div className='grid sm:grid-cols-2 gap-3'>
                        <input placeholder='Address line 1' value={patientAddress.line1} onChange={(event) => setPatientAddress({ ...patientAddress, line1: event.target.value })} className='field' required />
                        <input placeholder='PIN code' value={patientAddress.zipcode} onChange={(event) => setPatientAddress({ ...patientAddress, zipcode: event.target.value })} className='field' required />
                        <select value={patientAddress.district} onChange={(event) => setPatientAddress({ ...patientAddress, district: event.target.value, taluka: '' })} className='field' required><option value=''>Select district</option>{districts.map((item) => <option key={item._id} value={item.name}>{item.name}</option>)}</select>
                        <select value={patientAddress.taluka} onChange={(event) => setPatientAddress({ ...patientAddress, taluka: event.target.value })} disabled={!patientAddress.district} className='field' required><option value=''>Select taluka</option>{talukas.filter((item) => districts.find((district) => district.name === patientAddress.district)?._id === item.districtId).map((item) => <option key={item._id} value={item.name}>{item.name}</option>)}</select>
                        <input placeholder='Locality / town' value={patientAddress.village} onChange={(event) => setPatientAddress({ ...patientAddress, village: event.target.value })} className='field' required />
                        <input type='number' min='-90' max='90' step='any' placeholder='Latitude' value={patientAddress.latitude} onChange={(event) => setPatientAddress({ ...patientAddress, latitude: event.target.value })} className='field' required />
                        <input type='number' min='-180' max='180' step='any' placeholder='Longitude' value={patientAddress.longitude} onChange={(event) => setPatientAddress({ ...patientAddress, longitude: event.target.value })} className='field' required />
                        <button type='button' onClick={() => {
                            if (!navigator.geolocation) return toast.error('Live location is not supported by this browser.')
                            navigator.geolocation.getCurrentPosition(
                                ({ coords }) => setPatientAddress({ ...patientAddress, latitude: String(coords.latitude), longitude: String(coords.longitude) }),
                                () => toast.error('Allow location access or enter the latitude and longitude manually.')
                            )
                        }} className='min-h-11 rounded-xl border border-emerald-700 px-4 text-sm font-semibold text-emerald-800'>Use my live location</button>
                        <input placeholder='Landmark' value={landmark} onChange={(event) => setLandmark(event.target.value)} className='field' />
                        <textarea placeholder='Visit instructions' value={visitInstructions} onChange={(event) => setVisitInstructions(event.target.value)} className='field sm:col-span-2' rows='2' />
                    </div>
                    <div className='mt-3 grid sm:grid-cols-2 gap-3'>
                        {familyProfiles.length > 0 && <label className='block text-sm font-semibold text-slate-700 sm:col-span-2'>Book for family member<select value={selectedFamilyMemberId} onChange={(event) => {
                            const familyId = event.target.value
                            setSelectedFamilyMemberId(familyId)
                            const selected = familyProfiles.find((item) => item._id === familyId)
                            if (selected) setFamilyMember({
                                name: selected.name || '',
                                relationship: selected.relationship || '',
                                phone: '',
                                age: selected.age ?? ''
                            })
                        }} className='field'><option value=''>Myself</option>{familyProfiles.map((item) => <option key={item._id} value={item._id}>{item.name} · {item.relationship}</option>)}</select></label>}
                        <input placeholder='Family member name (optional)' value={familyMember.name} onChange={(event) => setFamilyMember({ ...familyMember, name: event.target.value })} className='field' />
                        <input placeholder='Relationship (optional)' value={familyMember.relationship} onChange={(event) => setFamilyMember({ ...familyMember, relationship: event.target.value })} className='field' />
                        <input placeholder='Health concern' value={healthConcern} onChange={(event) => setHealthConcern(event.target.value)} className='field' />
                        <input placeholder='Treatment type' value={treatmentType} onChange={(event) => setTreatmentType(event.target.value)} className='field' />
                        <select value={treatmentDurationMinutes} onChange={(event) => setTreatmentDurationMinutes(Number(event.target.value))} className='field'><option value={30}>30 minutes</option><option value={45}>45 minutes</option><option value={60}>60 minutes</option><option value={90}>90 minutes</option></select>
                    </div>
                </div>}

                {bookingStep === 4 && docSlots[slotIndex]?.find((slot) => slot.time === slotTime) && <section className='mb-6 rounded-xl border border-primary/20 bg-primary/5 p-5' aria-labelledby='booking-review-heading'>
                    <h3 id='booking-review-heading' className='font-semibold text-slate-900'>Review your appointment</h3>
                    <dl className='mt-3 grid gap-2 text-sm sm:grid-cols-2'>
                        <div><dt className='text-slate-500'>Physiotherapist</dt><dd className='font-medium text-slate-900'>{docInfo.name}</dd></div>
                        <div><dt className='text-slate-500'>Service</dt><dd className='font-medium capitalize text-slate-900'>{docInfo.speciality}</dd></div>
                        <div><dt className='text-slate-500'>Date and time</dt><dd className='font-medium text-slate-900'>{docSlots[slotIndex].find((slot) => slot.time === slotTime).datetime.toLocaleDateString()} · {slotTime}</dd></div>
                        <div><dt className='text-slate-500'>Visit type</dt><dd className='font-medium capitalize text-slate-900'>{consultationType.replace('-', ' ')}</dd></div>
                        <div><dt className='text-slate-500'>Consultation fee</dt><dd className='font-medium text-slate-900'>{currencySymbol}{Number(docInfo.fees || 0) + (consultationType === 'home-visit' ? Number(docInfo.homeVisitFee || 0) : 0)}</dd></div>
                    </dl>
                </section>}
                
                </>}
                <p>Available appointment slots</p>
                {slotsLoading && <p className='mt-3 text-sm text-slate-600' role='status'>Loading the physiotherapist&apos;s available times…</p>}
                {!slotsLoading && docSlots.length === 0 && <p className='mt-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900'>No available times are published for this consultation type yet. Try another visit type or check back later.</p>}
                <div className='flex gap-3 items-center w-full overflow-x-scroll mt-4'>
                    {docSlots.map((item, index) => (
                        <button type='button' onClick={() => { setSlotIndex(index); setSlotTime('') }} key={item[0].slotDate} className={`text-center py-4 min-w-16 rounded-full ${slotIndex === index ? 'bg-primary text-white' : 'border border-border'}`}>
                            <span className='block'>{daysOfWeek[item[0].datetime.getDay()]}</span>
                            <span className='block'>{item[0].datetime.getDate()}</span>
                            <span className='mt-1 block text-[10px]'>{item[0].datetime.toLocaleDateString(undefined, { month: 'short' })}</span>
                        </button>
                    ))}
                </div>

                <div className='flex items-center gap-3 w-full overflow-x-scroll mt-4'>
                    {(docSlots[slotIndex] || []).map((item) => (
                        <button type='button' onClick={() => setSlotTime(item.time)} key={item.id} className={`text-sm font-light flex-shrink-0 px-5 py-2 rounded-full ${item.time === slotTime ? 'bg-primary text-white' : 'text-textMuted border border-border'}`}>{item.time}</button>
                    ))}
                </div>

                <div className='flex flex-wrap gap-3'><button onClick={() => setBookingStep(2)} className='min-h-12 rounded-xl border border-slate-300 px-6 font-semibold text-slate-700'>{t('back')}</button><button onClick={() => bookingStep === 3 ? setBookingStep(4) : bookAppointment()} disabled={bookingLoading || !slotTime || !docSlots[slotIndex]?.some((slot) => slot.time === slotTime)} className='min-h-12 rounded-xl bg-primary px-8 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50'>{bookingLoading ? 'Submitting…' : bookingStep === 3 ? t('reviewBooking') : t('confirm')}</button></div>
                <p className='text-xs text-gray-500 mb-4'>Phone, WhatsApp, and clinic directions are shared after a successful booking.</p>
                </>}
            </div>

            <div className='mt-8 rounded-2xl border border-border bg-background p-5'>
                <p className='text-lg font-semibold text-textPrimary'>Share your experience</p>
                <div className='mt-4 flex items-center gap-2'>
                    {[1, 2, 3, 4, 5].map((star) => (
                        <button
                            key={star}
                            type='button'
                            onClick={() => setReviewRating(star)}
                            className={`text-xl ${star <= reviewRating ? 'text-yellow-500' : 'text-gray-300'}`}
                        >
                            ★
                        </button>
                    ))}
                </div>
                <textarea
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    rows={4}
                    className='mt-4 w-full rounded-xl border border-gray-300 p-3 text-sm text-gray-700'
                    placeholder='Tell other Maharashtra patients about your care experience.'
                />
                <button onClick={submitReview} className='mt-4 rounded-full bg-[#163f38] px-5 py-2 text-sm font-medium text-white'>Submit review</button>
            </div>

            {/* Reviews Section */}
            {reviews.length > 0 && (
                <div className='mt-8'>
                    <h3 className='text-lg font-semibold text-gray-800 mb-4'>Patient Reviews ({reviews.length})</h3>
                    <div className='space-y-4'>
                        {reviews.slice(0, 5).map((review, index) => (
                            <div key={index} className='border border-gray-200 rounded-lg p-4 bg-white'>
                                <div className='flex items-start justify-between mb-2'>
                                    <div>
                                        <p className='font-medium text-gray-800'>{review.userName || 'Anonymous'}</p>
                                        <div className='flex items-center gap-1 mt-1'>
                                            {[1, 2, 3, 4, 5].map((star) => (
                                                <span key={star} className={`text-sm ${star <= review.rating ? 'text-yellow-500' : 'text-gray-300'}`}>★</span>
                                            ))}
                                            <span className='text-sm text-gray-600 ml-2'>({review.rating}/5)</span>
                                        </div>
                                    </div>
                                    <span className='text-xs text-gray-500'>
                                        {new Date(review.createdAt).toLocaleDateString()}
                                    </span>
                                </div>
                                {review.comment && (
                                    <p className='text-gray-700 text-sm mt-2'>{review.comment}</p>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Listing Releated Doctors */}
            <RelatedDoctors speciality={docInfo.speciality} docId={docId} />
        </div>
    ) : null
}

export default Appointment