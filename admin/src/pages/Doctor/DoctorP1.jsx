import { useContext, useEffect, useState } from 'react'
import axios from 'axios'
import { toast } from 'react-toastify'
import { DoctorContext } from '../../context/DoctorContextContext'
import { AppContext } from '../../context/AppContextContext'

const DoctorP1 = () => {
  const { dToken, profileData } = useContext(DoctorContext)
  const { backendUrl } = useContext(AppContext)
  const [earnings, setEarnings] = useState(null)
  const [packageName, setPackageName] = useState('')
  const [sessionCount, setSessionCount] = useState(6)
  const [validityDays, setValidityDays] = useState(90)
  const [packagePrice, setPackagePrice] = useState('')
  const [appointmentId, setAppointmentId] = useState('')
  const [recordTitle, setRecordTitle] = useState('')
  const [recordContent, setRecordContent] = useState('')
  const [recordType, setRecordType] = useState('assessment')

  useEffect(() => {
    if (!dToken) return
    axios.get(`${backendUrl}/api/p1/earnings`, { headers: { dToken } })
      .then(({ data }) => { if (data.success) setEarnings(data.earnings) })
      .catch(() => setEarnings(null))
  }, [backendUrl, dToken])

  return (
    <main className='m-5 max-w-5xl'>
      <h1 className='text-2xl font-bold text-gray-800'>Professional Care Management</h1>
      <div className='mt-5 grid gap-4 md:grid-cols-3'>
        <article className='rounded-lg border bg-white p-4'><p className='text-sm text-gray-500'>Gross appointments</p><p className='mt-1 text-2xl font-bold'>₹{earnings?.gross || 0}</p></article>
        <article className='rounded-lg border bg-white p-4'><p className='text-sm text-gray-500'>Paid appointments</p><p className='mt-1 text-2xl font-bold'>₹{earnings?.paid || 0}</p></article>
        <article className='rounded-lg border bg-white p-4'><p className='text-sm text-gray-500'>Estimated earnings</p><p className='mt-1 text-2xl font-bold'>₹{earnings?.earnings || 0}</p></article>
      </div>
      <form onSubmit={async (event) => {
        event.preventDefault()
        try {
          const { data } = await axios.post(`${backendUrl}/api/p1/packages/create`, {
            name: packageName,
            sessionCount,
            validityDays,
            price: packagePrice
          }, { headers: { dToken } })
          if (data.success) {
            toast.success('Physiotherapy package created.')
            setPackageName('')
            setPackagePrice('')
          }
        } catch (error) {
          toast.error(error.response?.data?.message || error.message)
        }
      }} className='mt-5 rounded-lg border bg-white p-5'>
        <h2 className='font-semibold text-gray-800'>Create physiotherapy package</h2>
        <div className='mt-3 grid gap-3 md:grid-cols-2'>
          <input value={packageName} onChange={(event) => setPackageName(event.target.value)} placeholder='Package name' className='border rounded p-2' required />
          <input type='number' min='1' max='365' value={sessionCount} onChange={(event) => setSessionCount(Number(event.target.value))} placeholder='Session count' className='border rounded p-2' required />
          <input type='number' min='1' max='730' value={validityDays} onChange={(event) => setValidityDays(Number(event.target.value))} placeholder='Validity days' className='border rounded p-2' required />
          <input type='number' min='0' value={packagePrice} onChange={(event) => setPackagePrice(event.target.value)} placeholder='Package price' className='border rounded p-2' required />
        </div>
        <button className='mt-4 rounded bg-primary px-4 py-2 text-sm font-semibold text-white'>Create package</button>
      </form>
      <form onSubmit={async (event) => {
        event.preventDefault()
        try {
          const { data } = await axios.post(`${backendUrl}/api/treatment/doctor/create`, {
            appointmentId,
            recordType,
            title: recordTitle,
            content: recordContent
          }, { headers: { dToken } })
          if (data.success) {
            toast.success('Treatment record created.')
            setAppointmentId('')
            setRecordTitle('')
            setRecordContent('')
          }
        } catch (error) {
          toast.error(error.response?.data?.message || error.message)
        }
      }} className='mt-5 rounded-lg border bg-white p-5'>
        <h2 className='font-semibold text-gray-800'>Create treatment record</h2>
        <div className='mt-3 grid gap-3 md:grid-cols-2'>
          <input value={appointmentId} onChange={(event) => setAppointmentId(event.target.value)} placeholder='Appointment ID' className='border rounded p-2' required />
          <select value={recordType} onChange={(event) => setRecordType(event.target.value)} className='border rounded p-2'><option value='assessment'>Assessment</option><option value='plan'>Plan</option><option value='progress'>Progress</option><option value='exercise'>Exercise</option><option value='note'>Note</option><option value='report'>Report</option></select>
          <input value={recordTitle} onChange={(event) => setRecordTitle(event.target.value)} placeholder='Record title' className='border rounded p-2 md:col-span-2' required />
          <textarea value={recordContent} onChange={(event) => setRecordContent(event.target.value)} placeholder='Clinical record content' className='border rounded p-2 md:col-span-2' rows='4' required />
        </div>
        <button className='mt-4 rounded bg-primary px-4 py-2 text-sm font-semibold text-white'>Create record</button>
      </form>
      <section className='mt-5 rounded-lg border bg-white p-5'>
        <h2 className='font-semibold text-gray-800'>Professional verification</h2>
        <p className='mt-2 text-sm text-gray-600'>Status: {profileData?.verificationStatus || 'Pending Verification'}</p>
      </section>
    </main>
  )
}

export default DoctorP1
