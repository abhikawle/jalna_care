import { useContext, useEffect } from 'react'
import { assets } from '../../assets/assets'
import { AdminContext } from '../../context/AdminContextContext'
import { AppContext } from '../../context/AppContextContext'
import SubscriptionPlans from '../../components/SubscriptionPlans'

const Dashboard = () => {

  const { aToken, getDashData, cancelAppointment, dashData } = useContext(AdminContext)
  const { slotDateFormat, currency } = useContext(AppContext)
  const paidAppointments = (dashData?.latestAppointments || []).filter((appointment) => appointment.payment)
  const totalPayments = paidAppointments.reduce((total, appointment) => total + Number(appointment.amount || 0), 0)
  const platformCommission = paidAppointments.reduce((total, appointment) => total + (Number(appointment.platformCommission) || Number((appointment.amount * 0.2).toFixed(2))), 0)
  const physiotherapistEarnings = paidAppointments.reduce((total, appointment) => total + (Number(appointment.physiotherapistEarnings) || Number((appointment.amount - (Number(appointment.platformCommission) || Number((appointment.amount * 0.2).toFixed(2)))).toFixed(2))), 0)

  useEffect(() => {
    if (aToken) {
      getDashData()
    }
  }, [aToken, getDashData])

  return dashData && (
    <main className='m-4 max-w-7xl sm:m-6'>

      <div className='mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between'>
        <div>
          <p className='text-xs font-bold uppercase tracking-[0.16em] text-sky-600'>Administration</p>
          <h1 className='mt-1 text-3xl font-extrabold text-slate-900'>Operations overview</h1>
          <p className='mt-1 text-sm text-slate-500'>Live database-derived platform metrics</p>
        </div>
      </div>
      <div className='grid gap-3 sm:grid-cols-2 xl:grid-cols-4'>
        <div className='flex items-center gap-2 bg-white p-4 min-w-52 rounded border-2 border-gray-100 cursor-pointer hover:scale-105 transition-all'>
          <img className='w-14' src={assets.doctor_icon} alt="" />
          <div>
            <p className='text-xl font-semibold text-gray-600'>{dashData.doctors}</p>
            <p className='text-gray-400'>Physiotherapist Verification</p>
          </div>
        </div>
        <div className='flex items-center gap-2 bg-white p-4 min-w-52 rounded border-2 border-gray-100'><div className='text-2xl'>✓</div><div><p className='text-xl font-semibold text-gray-600'>{dashData.verifiedDoctors || 0}</p><p className='text-gray-400'>Verified Physiotherapists</p></div></div>
        <div className='flex items-center gap-2 bg-white p-4 min-w-52 rounded border-2 border-gray-100'><div className='text-2xl'>⌛</div><div><p className='text-xl font-semibold text-gray-600'>{dashData.pendingDoctors || 0}</p><p className='text-gray-400'>Pending Physiotherapists</p></div></div>
        <div className='flex items-center gap-2 bg-white p-4 min-w-52 rounded border-2 border-gray-100'><div className='text-2xl'>🏠</div><div><p className='text-xl font-semibold text-gray-600'>{dashData.homeVisitProviders || 0}</p><p className='text-gray-400'>Home Visit Providers</p></div></div>
        <div className='flex items-center gap-2 bg-white p-4 min-w-52 rounded border-2 border-gray-100'><div className='text-2xl'>📅</div><div><p className='text-xl font-semibold text-gray-600'>{dashData.todaysAppointments || 0}</p><p className='text-gray-400'>Today&apos;s Appointments</p></div></div>
        <div className='flex items-center gap-2 bg-white p-4 min-w-52 rounded border-2 border-gray-100 cursor-pointer hover:scale-105 transition-all'>
          <img className='w-14' src={assets.appointments_icon} alt="" />
          <div>
            <p className='text-xl font-semibold text-gray-600'>{dashData.appointments}</p>
            <p className='text-gray-400'>Appointment Management</p>
          </div>
        </div>
        <div className='flex items-center gap-2 bg-white p-4 min-w-52 rounded border-2 border-gray-100 cursor-pointer hover:scale-105 transition-all'>
          <img className='w-14' src={assets.patients_icon} alt="" />
          <div>
            <p className='text-xl font-semibold text-gray-600'>{dashData.patients}</p>
            <p className='text-gray-400'>Patient Management</p></div>
        </div>
      </div>

      <section className='mt-8 rounded border border-gray-100 bg-white p-5'>
        <h2 className='mb-4 text-lg font-semibold text-gray-700'>Finance</h2>
        <div className='grid gap-3 sm:grid-cols-3'>
          <div className='rounded border p-4'><p className='text-sm text-gray-500'>Patient payments received</p><p className='mt-1 text-xl font-semibold text-gray-700'>{currency}{totalPayments.toFixed(2)}</p></div>
          <div className='rounded border p-4'><p className='text-sm text-gray-500'>Platform commission (20%)</p><p className='mt-1 text-xl font-semibold text-gray-700'>{currency}{platformCommission.toFixed(2)}</p></div>
          <div className='rounded border p-4'><p className='text-sm text-gray-500'>Physiotherapist payout share (80%)</p><p className='mt-1 text-xl font-semibold text-gray-700'>{currency}{physiotherapistEarnings.toFixed(2)}</p></div>
        </div>
      </section>
      <SubscriptionPlans />

      <div className='bg-white'>
        <div className='flex items-center gap-2.5 px-4 py-4 mt-10 rounded-t border'>
          <img src={assets.list_icon} alt="" />
          <p className='font-semibold'>Latest Bookings</p>
        </div>

        <div className='pt-4 border border-t-0'>
          {dashData.latestAppointments.slice(0, 5).map((item, index) => (
            <div className='flex items-center px-6 py-3 gap-3 hover:bg-gray-100' key={index}>
              <img className='rounded-full w-10' src={item.docData.image} alt="" />
              <div className='flex-1 text-sm'>
                <p className='text-gray-800 font-medium'>{item.docData.name}</p>
                <p className='text-gray-600 '>Booking on {slotDateFormat(item.slotDate)}</p>
              </div>
              {item.cancelled ? <p className='text-red-400 text-xs font-medium'>Cancelled</p> : item.isCompleted ? <p className='text-green-500 text-xs font-medium'>Completed</p> : <img onClick={() => cancelAppointment(item._id)} className='w-10 cursor-pointer' src={assets.cancel_icon} alt="" />}
            </div>
          ))}
        </div>
      </div>

    </main>
  )
}

export default Dashboard