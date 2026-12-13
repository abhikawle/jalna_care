import { CalendarDays, Clock3 } from 'lucide-react'
import { Link } from 'react-router-dom'
import PropTypes from 'prop-types'
import toDate from '../utils/appointmentDates'

const AppointmentCard = ({ appointment }) => {
  const date = toDate(appointment.slotDate)
  const status = appointment.cancelled ? 'Cancelled' : appointment.isCompleted ? 'Completed' : 'Upcoming'

  return (
    <article className='flex gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm'>
      {appointment.docData?.image ? <img src={appointment.docData.image} alt='' className='h-12 w-12 shrink-0 rounded-xl object-cover' /> : <span className='h-12 w-12 shrink-0 rounded-xl bg-blue-50' aria-hidden='true' />}
      <div className='min-w-0 flex-1'>
        <div className='flex flex-wrap items-start justify-between gap-2'>
          <div className='min-w-0'><p className='truncate font-semibold text-slate-900'>{appointment.docData?.name || 'Physiotherapist'}</p><p className='mt-0.5 text-sm text-slate-500'>{appointment.docData?.speciality || 'Physiotherapy'}</p></div>
          <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${appointment.cancelled ? 'bg-rose-50 text-rose-700' : appointment.isCompleted ? 'bg-slate-100 text-slate-600' : 'bg-emerald-50 text-emerald-700'}`}>{status}</span>
        </div>
        <div className='mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600'>
          <span className='inline-flex items-center gap-1.5'><CalendarDays size={14} />{date ? date.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) : appointment.slotDate || 'Date unavailable'}</span>
          <span className='inline-flex items-center gap-1.5'><Clock3 size={14} />{appointment.slotTime || 'Time unavailable'}</span>
          <span className='capitalize'>{String(appointment.consultationType || 'in-clinic').replace('-', ' ')}</span>
        </div>
        <Link to='/my-appointments' className='mt-3 inline-block text-xs font-semibold text-primary hover:underline'>View details</Link>
      </div>
    </article>
  )
}

AppointmentCard.propTypes = {
  appointment: PropTypes.shape({
    slotDate: PropTypes.string,
    slotTime: PropTypes.string,
    cancelled: PropTypes.bool,
    isCompleted: PropTypes.bool,
    consultationType: PropTypes.string,
    docData: PropTypes.shape({
      image: PropTypes.string,
      name: PropTypes.string,
      speciality: PropTypes.string,
    }),
  }).isRequired,
}

export default AppointmentCard
