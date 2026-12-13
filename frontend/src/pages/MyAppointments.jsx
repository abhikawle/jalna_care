import { useCallback, useContext, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useLocation } from 'react-router-dom'
import { AppContext } from '../context/AppContextContext'
import isInvalidSessionError from '../utils/authErrors'
import axios from 'axios'
import { toast } from 'react-toastify'
import { assets } from '../assets/assets'
import PageHeader from '../components/PageHeader'
import { Link } from 'react-router-dom'

const MyAppointments = () => {

    const { backendUrl, token, clearInvalidToken } = useContext(AppContext)
    const navigate = useNavigate()
    const location = useLocation()
    const isHistory = location.pathname === '/my-history'

    const [appointments, setAppointments] = useState([])
    const [payment, setPayment] = useState('')
    const [showReviewModal, setShowReviewModal] = useState(false)
    const [selectedAppointment, setSelectedAppointment] = useState(null)
    const [rating, setRating] = useState(5)
    const [comment, setComment] = useState('')
    const [reviewLoading, setReviewLoading] = useState(false)

    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

    // Function to format the date eg. ( 20_01_2000 => 20 Jan 2000 )
    const slotDateFormat = (slotDate) => {
        if (!slotDate) return 'Date unavailable'
        if (/^\d{4}-\d{2}-\d{2}$/.test(slotDate)) {
            const [year, month, day] = slotDate.split('-')
            return `${Number(day)} ${months[Number(month) - 1]} ${year}`
        }

        const dateArray = slotDate.split('_')
        return dateArray[0] + " " + months[Number(dateArray[1]) - 1] + " " + dateArray[2]
    }

    // Getting User Appointments Data Using API
    const getUserAppointments = useCallback(async () => {
        try {

            const { data } = await axios.get(backendUrl + '/api/user/appointments', { headers: { token } })
            if (!data.success || !Array.isArray(data.appointments)) throw new Error(data.message || 'Appointment history is unavailable.')
            setAppointments([...data.appointments].reverse())

        } catch (error) {
            console.log(error)
            if (isInvalidSessionError(error)) {
                clearInvalidToken()
                return
            }
            toast.error(error.message)
        }
    }, [backendUrl, clearInvalidToken, token])

    // Function to cancel appointment Using API
    const cancelAppointment = async (appointmentId) => {

        try {

            const { data } = await axios.post(backendUrl + '/api/user/cancel-appointment', { appointmentId }, { headers: { token } })

            if (data.success) {
                toast.success(data.message)
                getUserAppointments()
            } else {
                toast.error(data.message)
            }

        } catch (error) {
            console.log(error)
            toast.error(error.message)
        }

    }

    const rescheduleAppointment = async (appointmentId) => {
        const slotDate = window.prompt('Enter new appointment date (YYYY-MM-DD)')
        if (!slotDate) return
        const slotTime = window.prompt('Enter new appointment time (HH:MM, 24-hour)')
        if (!slotTime) return
        try {
            const { data } = await axios.post(
                backendUrl + '/api/user/reschedule-appointment',
                { appointmentId, slotDate, slotTime },
                { headers: { token } }
            )
            if (data.success) {
                toast.success(data.message)
                getUserAppointments()
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            toast.error(error.response?.data?.message || error.message)
        }
    }

    const verifyArrivalOtp = async (appointmentId) => {
        const otp = window.prompt('Enter the 6-digit arrival verification code')
        if (!otp) return
        try {
            const { data } = await axios.post(
                backendUrl + '/api/appointment-safety/patient/verify-arrival-otp',
                { appointmentId, otp },
                { headers: { token } }
            )
            if (data.success) {
                toast.success(data.message)
                getUserAppointments()
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            toast.error(error.response?.data?.message || error.message)
        }
    }

    const acknowledgeCompletion = async (appointmentId) => {
        try {
            const { data } = await axios.post(
                backendUrl + '/api/appointment-safety/patient/acknowledge-completion',
                { appointmentId },
                { headers: { token } }
            )
            if (data.success) {
                toast.success(data.message)
                getUserAppointments()
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            toast.error(error.response?.data?.message || error.message)
        }
    }

    const setLocationConsent = async (appointmentId, consent) => {
        try {
            const { data } = await axios.post(
                backendUrl + '/api/appointment-safety/patient/location-consent',
                { appointmentId, consent },
                { headers: { token } }
            )
            if (data.success) {
                toast.success(consent ? 'Location sharing enabled for this appointment.' : 'Location sharing disabled.')
                getUserAppointments()
            }
        } catch (error) {
            toast.error(error.response?.data?.message || error.message)
        }
    }

    const reportReview = async (appointment) => {
        const reason = window.prompt('Report reason: inappropriate, false-information, medical-sensitive, harassment, spam, or other')
        if (!reason) return
        const description = window.prompt('Optional description') || ''
        try {
            await axios.post(
                backendUrl + '/api/review/report',
                { docId: appointment.docId, appointmentId: appointment._id, reason, description },
                { headers: { token } }
            )
            toast.success('Review report submitted.')
        } catch (error) {
            toast.error(error.response?.data?.message || error.message)
        }
    }

    // Function to open review modal
    const openReviewModal = (appointment) => {
        setSelectedAppointment(appointment)
        if (appointment.hasReview && appointment.review) {
            setRating(appointment.review.rating)
            setComment(appointment.review.comment)
        } else {
            setRating(5)
            setComment('')
        }
        setShowReviewModal(true)
    }

    // Function to submit review
    const submitReview = async () => {
        if (!selectedAppointment) return

        try {
            setReviewLoading(true)
            const { data } = await axios.post(
                backendUrl + '/api/review/submit',
                {
                    appointmentId: selectedAppointment._id,
                    docId: selectedAppointment.docId,
                    rating,
                    comment
                },
                { headers: { token } }
            )

            if (data.success) {
                toast.success(data.message)
                setShowReviewModal(false)
                getUserAppointments()
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            console.log(error)
            toast.error(error.message)
        } finally {
            setReviewLoading(false)
        }
    }

    const initPay = (order) => {
        const options = {
            key: import.meta.env.VITE_RAZORPAY_KEY_ID,
            amount: order.amount,
            currency: order.currency,
            name: 'Appointment Payment',
            description: "Appointment Payment",
            order_id: order.id,
            receipt: order.receipt,
            handler: async (response) => {


                try {
                    const { data } = await axios.post(backendUrl + "/api/user/verifyRazorpay", response, { headers: { token } });
                    if (data.success) {
                        navigate('/my-appointments')
                        getUserAppointments()
                    }
                } catch (error) {
                    console.log(error)
                    toast.error(error.message)
                }
            }
        };
        const rzp = new window.Razorpay(options);
        rzp.open();
    };

    // Function to make payment using razorpay
    const appointmentRazorpay = async (appointmentId) => {
        try {
            const { data } = await axios.post(backendUrl + '/api/user/payment-razorpay', { appointmentId }, { headers: { token } })
            if (data.success) {
                initPay(data.order)
            }else{
                toast.error(data.message)
            }
        } catch (error) {
            console.log(error)
            toast.error(error.message)
        }
    }

    // Function to make payment using stripe
    const appointmentStripe = async (appointmentId) => {
        try {
            const { data } = await axios.post(backendUrl + '/api/user/payment-stripe', { appointmentId }, { headers: { token } })
            if (data.success) {
                const { session_url } = data
                window.location.replace(session_url)
            }else{
                toast.error(data.message)
            }
        } catch (error) {
            console.log(error)
            toast.error(error.message)
        }
    }



    useEffect(() => {
        if (token) {
            getUserAppointments()
        }
    }, [getUserAppointments, token])

    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const visibleAppointments = appointments.filter((item) => {
        const date = /^\d{4}-\d{2}-\d{2}$/.test(item.slotDate || '')
            ? new Date(`${item.slotDate}T00:00:00`)
            : (() => {
                const [day, month, year] = (item.slotDate || '').split('_').map(Number)
                return day && month && year ? new Date(year, month - 1, day) : null
            })()
        if (isHistory) return item.cancelled || item.isCompleted || (date && date < today)
        return !item.cancelled && !item.isCompleted && (!date || date >= today)
    })

    return (
        <div className='space-y-5'>
            <PageHeader title={isHistory ? 'Appointment history' : 'My appointments'} description={isHistory ? 'Review completed, cancelled, and previous visits.' : 'Review upcoming, completed, or cancelled appointment details.'} action={!isHistory && <Link to='/book-appointment' className='inline-flex min-h-10 items-center justify-center rounded-xl bg-primary px-4 text-sm font-semibold text-white'>Book appointment</Link>} />
            <div className='space-y-4'>
                {visibleAppointments.map((item, index) => (
                    <div key={item._id || index} className='grid grid-cols-[5rem_1fr] gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-[8rem_1fr_auto] sm:gap-6 sm:p-5'>
                        <div>
                            {item.docData?.image ? <img className='h-20 w-20 rounded-xl bg-primary/5 object-cover sm:h-28 sm:w-28' src={item.docData.image} alt={`Portrait of ${item.docData.name || 'physiotherapist'}`} /> : <div className='h-20 w-20 rounded-xl bg-slate-100 sm:h-28 sm:w-28' aria-hidden='true' />}
                        </div>
                        <div className='min-w-0 flex-1 text-sm text-slate-600'>
                            <p className='text-base font-semibold text-slate-900'>{item.docData?.name || 'Physiotherapist'}</p>
                            <p>{item.docData?.speciality}</p>
                            <div className='mt-2 flex flex-wrap gap-2'>
                                {item.consultationType && (
                                    <span className='rounded-full bg-primary/5 px-2 py-1 text-xs font-medium text-primary'>
                                        {item.consultationType === 'same-day' ? '⚡ Same-day' : item.consultationType === 'video' ? '📱 Video' : '🏥 In-clinic'}
                                    </span>
                                )}
                                {item.isUrgent && (
                                    <span className='rounded-full bg-orange-100 px-2 py-1 text-xs font-medium text-orange-700'>Urgent</span>
                                )}
                            </div>
                            {!item.cancelled && !item.payment && item.docData.isDemo && <p className='mt-3 rounded border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900'>Demo appointment saved. Payment is disabled for this provider.</p>}
                            {!item.cancelled && !item.payment && !item.docData.isDemo && <p className='mt-3 rounded border border-emerald-100 bg-emerald-50 p-3 text-sm text-emerald-900'>Contact details unlock after payment.</p>}
                            {!item.cancelled && item.payment && <div className='mt-3 rounded border border-green-200 bg-green-50 p-3 text-sm text-green-800'><p className='font-semibold'>Contact Physiotherapist</p><p>{item.docData.phoneNumber || 'Phone number unavailable'}</p><p>{[item.docData.clinicAddress?.line1, item.docData.clinicAddress?.line2, item.docData.clinicAddress?.village, item.docData.clinicAddress?.taluka, item.docData.clinicAddress?.city, item.docData.clinicAddress?.state, item.docData.clinicAddress?.zipcode].filter(Boolean).join(', ') || 'Clinic address unavailable'}</p><div className='mt-2 flex flex-wrap gap-2'><a href={`tel:${item.docData.phoneNumber}`} className='rounded bg-green-700 px-3 py-1 text-white'>Call Now</a>{item.docData.phoneNumber && <a href={`https://wa.me/${item.docData.phoneNumber.replace(/\D/g, '')}`} target='_blank' rel='noreferrer' className='rounded border border-green-700 px-3 py-1 text-green-700'>WhatsApp</a>}<a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([item.docData.clinicAddress?.line1, item.docData.clinicAddress?.line2, item.docData.clinicAddress?.village, item.docData.clinicAddress?.taluka, item.docData.clinicAddress?.city, item.docData.clinicAddress?.state, item.docData.clinicAddress?.zipcode].filter(Boolean).join(', '))}`} target='_blank' rel='noreferrer' className='rounded border border-green-700 px-3 py-1 text-green-700'>Directions</a></div></div>}
                            <p className='mt-2 font-medium text-slate-800'>Address:</p>
                            <p>{item.docData?.address?.line1 || 'Address available after booking confirmation'}</p>
                            {item.docData?.address?.line2 && <p>{item.docData.address.line2}</p>}
                            <p className='mt-1'><span className='font-medium text-slate-800'>Date &amp; Time:</span> {slotDateFormat(item.slotDate)} | {item.slotTime}</p>
                        </div>
                        <div className='col-span-2 flex flex-col gap-2 text-center text-sm sm:col-span-1 sm:min-w-44 sm:justify-end'>
                            {isHistory && item.docId && <button onClick={() => navigate(`/appointment/${item.docId}`)} className='sm:min-w-44 rounded-xl bg-primary py-2 font-semibold text-white hover:bg-primary/90'>Book again</button>}
                            {!item.docData.isDemo && !item.cancelled && !item.payment && !item.isCompleted && payment !== item._id && <button onClick={() => setPayment(item._id)} className='text-[#696969] sm:min-w-48 py-2 border rounded hover:bg-primary hover:text-white transition-all duration-300'>Pay Online</button>}
                            {!item.docData.isDemo && !item.cancelled && !item.payment && !item.isCompleted && payment === item._id && <button onClick={() => appointmentStripe(item._id)} className='text-[#696969] sm:min-w-48 py-2 border rounded hover:bg-gray-100 hover:text-white transition-all duration-300 flex items-center justify-center'><img className='max-w-20 max-h-5' src={assets.stripe_logo} alt="" /></button>}
                            {!item.docData.isDemo && !item.cancelled && !item.payment && !item.isCompleted && payment === item._id && <button onClick={() => appointmentRazorpay(item._id)} className='text-[#696969] sm:min-w-48 py-2 border rounded hover:bg-gray-100 hover:text-white transition-all duration-300 flex items-center justify-center'><img className='max-w-20 max-h-5' src={assets.razorpay_logo} alt="" /></button>}
                            {!item.cancelled && item.payment && !item.isCompleted && <button className='sm:min-w-48 py-2 border border-border rounded text-textMuted bg-primary/5'>Paid</button>}

                            {item.isCompleted && !item.hasReview && <button onClick={() => openReviewModal(item)} className='sm:min-w-48 py-2 border border-emerald-700 rounded text-emerald-800 hover:bg-emerald-50 transition-all'>Rate Physiotherapist</button>}
                            {item.isCompleted && item.hasReview && <button onClick={() => openReviewModal(item)} className='sm:min-w-48 py-2 border border-green-500 rounded text-green-500 flex items-center justify-center gap-1'>⭐ {item.review?.rating} | Edit</button>}

                            {!item.cancelled && !item.isCompleted && <button onClick={() => cancelAppointment(item._id)} className='text-[#696969] sm:min-w-48 py-2 border rounded hover:bg-red-600 hover:text-white transition-all duration-300'>Cancel appointment</button>}
                            {!item.cancelled && !item.isCompleted && <button onClick={() => rescheduleAppointment(item._id)} className='text-[#696969] sm:min-w-48 py-2 border rounded hover:bg-primary hover:text-white transition-all duration-300'>Reschedule appointment</button>}
                            {['Confirmed','On the Way','Arrived'].includes(item.status) && <button onClick={() => verifyArrivalOtp(item._id)} className='sm:min-w-48 py-2 border border-indigo-600 rounded text-indigo-700'>Verify arrival</button>}
                            {item.isCompleted && !item.patientCompletionAcknowledgedAt && <button onClick={() => acknowledgeCompletion(item._id)} className='sm:min-w-48 py-2 border border-emerald-600 rounded text-emerald-700'>Acknowledge completion</button>}
                            {['Confirmed','On the Way','Arrived','In Progress'].includes(item.status) && <button onClick={() => setLocationConsent(item._id, !item.patientLocationShared)} className='sm:min-w-48 py-2 border border-slate-400 rounded text-slate-700'>{item.patientLocationShared ? 'Disable location sharing' : 'Enable location sharing'}</button>}
                            {item.cancelled && !item.isCompleted && <button className='sm:min-w-48 py-2 border border-red-500 rounded text-red-500'>Appointment cancelled</button>}
                        </div>
                    </div>
                ))}
                {visibleAppointments.length === 0 && <div className='rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center'><p className='font-semibold text-slate-900'>{isHistory ? 'No past appointments yet' : 'No upcoming appointments'}</p><p className='mt-1 text-sm text-slate-500'>{isHistory ? 'Completed and cancelled visits will appear here.' : 'Book a physiotherapist when you are ready to begin.'}</p>{!isHistory && <Link to='/book-appointment' className='mt-4 inline-flex rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white'>Find a physiotherapist</Link>}</div>}
            </div>

            {/* Review Modal */}
            {showReviewModal && selectedAppointment && (
                <div className='fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50'>
                    <div className='bg-white rounded-lg shadow-lg max-w-md w-full p-6'>
                        <div className='flex justify-between items-center mb-4'>
                            <h3 className='text-lg font-semibold text-gray-800'>Rate your experience</h3>
                            <button onClick={() => setShowReviewModal(false)} className='text-gray-500 hover:text-gray-700 text-2xl'>×</button>
                        </div>

                        <p className='text-sm text-gray-600 mb-2'>Dr. {selectedAppointment.docData.name}</p>

                        {/* Star Rating */}
                        <div className='mb-4'>
                            <label className='block text-sm font-medium text-gray-700 mb-2'>Rating</label>
                            <div className='flex gap-2'>
                                {[1, 2, 3, 4, 5].map((star) => (
                                    <button
                                        key={star}
                                        onClick={() => setRating(star)}
                                        className={`text-3xl transition-all ${
                                            star <= rating ? 'text-yellow-400' : 'text-gray-300'
                                        }`}
                                    >
                                        ★
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Comment */}
                        <div className='mb-4'>
                            <label className='block text-sm font-medium text-gray-700 mb-2'>Your feedback (optional)</label>
                            <textarea
                                value={comment}
                                onChange={(e) => setComment(e.target.value)}
                                placeholder='Share your experience...'
                                className='w-full border border-gray-300 rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary'
                                rows='3'
                            />
                        </div>

                        {/* Buttons */}
                        <div className='flex gap-2'>
                            <button
                                onClick={() => setShowReviewModal(false)}
                                className='flex-1 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-all'
                            >
                                Cancel
                            </button>
                            <button
                                onClick={submitReview}
                                disabled={reviewLoading}
                                className='flex-1 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-all disabled:opacity-50'
                            >
                                {reviewLoading ? 'Submitting...' : 'Submit Review'}
                            </button>
                            {selectedAppointment?.hasReview && <button type='button' onClick={() => reportReview(selectedAppointment)} className='flex-1 py-2 border border-red-300 rounded-lg text-red-700'>Report review</button>}
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

export default MyAppointments