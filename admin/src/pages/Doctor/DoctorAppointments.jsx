import { useContext, useEffect } from 'react'
import { DoctorContext } from '../../context/DoctorContextContext'
import { AppContext } from '../../context/AppContextContext'
import { assets } from '../../assets/assets'

const DoctorAppointments = () => {

  const { dToken, appointments, getAppointments, cancelAppointment, completeAppointment, rescheduleAppointment, updateAppointmentStatus, generateArrivalOtp, respondToReview } = useContext(DoctorContext)
  const { slotDateFormat, calculateAge, currency } = useContext(AppContext)

  useEffect(() => {
    if (dToken) {
      getAppointments()
    }
  }, [dToken, getAppointments])

  return (
    <div className='w-full max-w-6xl m-5 '>

      <p className='mb-3 text-lg font-medium'>All Appointments</p>

      <div className='bg-white border rounded text-sm max-h-[80vh] overflow-y-scroll'>
        <div className='max-sm:hidden grid grid-cols-[0.5fr_2fr_1fr_1fr_3fr_1fr_1fr] gap-1 py-3 px-6 border-b'>
          <p>#</p>
          <p>Patient</p>
          <p>Payment</p>
          <p>Age</p>
          <p>Date & Time</p>
          <p>Fees</p>
          <p>Action</p>
        </div>
        {appointments.map((item, index) => (
          <div className='flex flex-wrap justify-between max-sm:gap-5 max-sm:text-base sm:grid grid-cols-[0.5fr_2fr_1fr_1fr_3fr_1fr_1fr] gap-1 items-center text-gray-500 py-3 px-6 border-b hover:bg-gray-50' key={index}>
            <p className='max-sm:hidden'>{index}</p>
            <div className='flex items-center gap-2'>
              <img src={item.userData.image} className='w-8 rounded-full' alt="" /> <p>{item.userData.name}</p>
            </div>
            <div>
              <p className='text-xs inline border border-primary px-2 rounded-full'>
                {item.payment?'Online':'CASH'}
              </p>
            </div>
            <p className='max-sm:hidden'>{calculateAge(item.userData.dob)}</p>
            <p>{slotDateFormat(item.slotDate)}, {item.slotTime}</p>
            <p>{currency}{item.amount}</p>
            {item.cancelled
              ? <p className='text-red-400 text-xs font-medium'>Cancelled</p>
              : item.isCompleted
                ? <p className='text-green-500 text-xs font-medium'>Completed</p>
                : <div className='flex'>
                  <img onClick={() => cancelAppointment(item._id)} className='w-10 cursor-pointer' src={assets.cancel_icon} alt="" />
                  <img onClick={() => completeAppointment(item._id)} className='w-10 cursor-pointer' src={assets.tick_icon} alt="" />
                  <button type='button' onClick={() => rescheduleAppointment(item._id)} className='min-h-8 px-2 text-xs border border-primary rounded text-primary'>Reschedule</button>
                  <div className='ml-1 flex flex-wrap gap-1'>
                    {item.status === 'Requested' && <button type='button' onClick={() => updateAppointmentStatus(item._id, 'Confirmed')} className='min-h-8 px-2 text-xs border border-emerald-600 rounded text-emerald-700'>Confirm</button>}
                    {item.status === 'Confirmed' && <button type='button' onClick={() => updateAppointmentStatus(item._id, 'On the Way')} className='min-h-8 px-2 text-xs border border-blue-600 rounded text-blue-700'>On the Way</button>}
                    {['Confirmed','On the Way','Arrived'].includes(item.status) && <button type='button' onClick={() => generateArrivalOtp(item._id)} className='min-h-8 px-2 text-xs border border-indigo-600 rounded text-indigo-700'>Arrival OTP</button>}
                    {item.status === 'On the Way' && <button type='button' onClick={() => updateAppointmentStatus(item._id, 'Arrived')} className='min-h-8 px-2 text-xs border border-blue-600 rounded text-blue-700'>Arrived</button>}
                    {item.status === 'Arrived' && <button type='button' onClick={() => updateAppointmentStatus(item._id, 'In Progress')} className='min-h-8 px-2 text-xs border border-amber-600 rounded text-amber-700'>Start</button>}
                    {item.status === 'In Progress' && <button type='button' onClick={() => updateAppointmentStatus(item._id, 'Completed')} className='min-h-8 px-2 text-xs border border-emerald-600 rounded text-emerald-700'>Complete</button>}
                    {item.isCompleted && item.hasReview && <button type='button' onClick={() => respondToReview(item._id)} className='min-h-8 px-2 text-xs border border-slate-500 rounded text-slate-700'>Respond to review</button>}
                  </div>
                </div>
            }
          </div>
        ))}
      </div>

    </div>
  )
}

export default DoctorAppointments