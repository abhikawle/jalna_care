import { BadgeCheck, CalendarPlus, Heart, MapPin, Star } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import PropTypes from 'prop-types'
import { useContext, useState } from 'react'
import axios from 'axios'
import { toast } from 'react-toastify'
import { AppContext } from '../context/AppContextContext'

const DoctorCard = ({ doctor, compact = false }) => {
  const navigate = useNavigate()
  const { backendUrl, token } = useContext(AppContext)
  const [favorite, setFavorite] = useState(false)
  const modes = Array.from(new Set([
    ...(doctor.consultationModes || []),
    ...(doctor.homeVisitAvailable === true ? ['home-visit'] : []),
  ]))
  const location = [doctor.address?.taluka || doctor.taluka, doctor.address?.city || doctor.district].filter(Boolean).join(', ')
  const verified = doctor.isVerified === true && ['verified','Approved'].includes(doctor.verificationStatus)

  const openProfile = async () => {
    if (token) {
      try {
        await axios.post(`${backendUrl}/api/patient/recent-doctor`, { docId: doctor._id }, { headers: { token } })
      } catch {
        // Recent views are optional and must not block profile navigation.
      }
    }
    navigate(`/appointment/${doctor._id}`)
  }

  const toggleFavorite = async () => {
    if (!token) return navigate('/login')
    try {
      const { data } = await axios.post(`${backendUrl}/api/patient/favorite-doctor`, { docId: doctor._id }, { headers: { token } })
      setFavorite(data.favorite)
      toast.success(data.favorite ? 'Physiotherapist saved.' : 'Physiotherapist removed from saved list.')
    } catch (error) {
      toast.error(error.response?.data?.message || error.message)
    }
  }

  return (
    <article className='overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:border-blue-200 hover:shadow-md'>
      <div className={`flex gap-4 p-4 ${compact ? 'sm:p-4' : 'sm:p-5'}`}>
        {doctor.image ? <img src={doctor.image} alt={`Portrait of ${doctor.name}`} className='h-24 w-24 shrink-0 rounded-xl bg-slate-100 object-cover sm:h-28 sm:w-28' /> : <div className='flex h-24 w-24 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-sm text-slate-400 sm:h-28 sm:w-28' aria-label='No profile photo'>No photo</div>}
        <div className='min-w-0 flex-1'>
          <div className='flex flex-wrap items-center gap-2'>
            <h3 className='truncate text-base font-semibold text-slate-900'>{doctor.name}</h3>
            {verified && <span className='inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-1 text-[11px] font-semibold text-emerald-700'><BadgeCheck size={14} />Verified</span>}
          </div>
          <p className='mt-1 text-sm text-slate-600'>{[doctor.degree, doctor.experience ? `${doctor.experience} experience` : ''].filter(Boolean).join(' · ') || 'Qualification information not listed'}</p>
          <p className='mt-1 text-sm font-medium text-blue-800'>{doctor.speciality || 'Physiotherapy'}</p>
          <div className='mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-slate-500'>
            {Number.isFinite(doctor.distanceMeters) && <span className='inline-flex items-center gap-1 font-medium text-emerald-700'><MapPin size={13} />{(doctor.distanceMeters / 1000).toFixed(1)} km away</span>}
            {location && <span>{location}</span>}
            {Number.isFinite(doctor.fees) && <span>₹{doctor.fees} consultation</span>}
            {doctor.avgRating > 0 && <span className='inline-flex items-center gap-1'><Star size={13} className='fill-amber-400 text-amber-400' />{doctor.avgRating.toFixed(1)}{doctor.totalReviews > 0 ? ` (${doctor.totalReviews})` : ''}</span>}
          </div>
          {!!modes.length && <div className='mt-2 flex flex-wrap gap-1.5'>{modes.map((mode) => <span key={mode} className='rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-medium capitalize text-slate-600'>{mode.replace('-', ' ')}</span>)}</div>}
        </div>
      </div>
      <div className='grid grid-cols-3 gap-2 border-t border-slate-100 p-3 sm:px-4'>
        <button type='button' onClick={openProfile} className='min-h-10 rounded-xl border border-slate-200 px-3 text-sm font-semibold text-slate-700 hover:bg-slate-50'>View profile</button>
        <button type='button' onClick={openProfile} className='inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl border border-primary px-3 text-sm font-semibold text-primary hover:bg-primary/5'><CalendarPlus size={16} />Book</button>
        <button type='button' onClick={toggleFavorite} aria-pressed={favorite} className={`inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl px-3 text-sm font-semibold ${favorite ? 'bg-rose-50 text-rose-700 border border-rose-200' : 'bg-primary text-white'}`}><Heart size={16} fill={favorite ? 'currentColor' : 'none'} />{favorite ? 'Saved' : 'Save'}</button>
      </div>
    </article>
  )
}

DoctorCard.propTypes = {
  compact: PropTypes.bool,
  doctor: PropTypes.shape({
    _id: PropTypes.string,
    image: PropTypes.string,
    name: PropTypes.string,
    degree: PropTypes.string,
    experience: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    speciality: PropTypes.string,
    distanceMeters: PropTypes.number,
    fees: PropTypes.number,
    avgRating: PropTypes.number,
    totalReviews: PropTypes.number,
    isVerified: PropTypes.bool,
    verificationStatus: PropTypes.string,
    homeVisitAvailable: PropTypes.bool,
    consultationModes: PropTypes.arrayOf(PropTypes.string),
    district: PropTypes.string,
    taluka: PropTypes.string,
    address: PropTypes.shape({
      taluka: PropTypes.string,
      city: PropTypes.string,
    }),
  }).isRequired,
}

export default DoctorCard
