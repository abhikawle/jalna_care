import { useContext, useState } from 'react'
import axios from 'axios'
import { toast } from 'react-toastify'
import { AppContext } from '../context/AppContextContext'
import PageHeader from '../components/PageHeader'

const categories = ['misconduct','incorrect-details','unsafe-conditions','appointment-dispute','harassment','fraud','other']

const SafetyReport = () => {
  const { backendUrl, token } = useContext(AppContext)
  const [category, setCategory] = useState('other')
  const [description, setDescription] = useState('')
  const [appointmentId, setAppointmentId] = useState('')
  const [loading, setLoading] = useState(false)

  const submit = async (event) => {
    event.preventDefault()
    setLoading(true)
    try {
      const { data } = await axios.post(`${backendUrl}/api/safety/patient`, {
        subjectRole: 'doctor',
        category,
        description,
        appointmentId: appointmentId || null
      }, { headers: { token } })
      if (!data.success) throw new Error(data.message)
      toast.success('Safety report submitted.')
      setDescription('')
      setAppointmentId('')
    } catch (error) {
      toast.error(error.response?.data?.message || error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className='mx-auto max-w-3xl'>
      <PageHeader title='Safety report' description='Report a concern about an appointment or physiotherapist.' />
      <p className='mb-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900'>      RehabSphere is not an emergency medical service. For immediate danger or a medical emergency, contact the appropriate emergency services.</p>
      <form onSubmit={submit} className='space-y-4 rounded-2xl border border-slate-200 bg-white p-5'>
        <label className='block text-sm font-semibold text-slate-700'>Appointment ID <input value={appointmentId} onChange={(event) => setAppointmentId(event.target.value)} className='field' placeholder='Optional' /></label>
        <label className='block text-sm font-semibold text-slate-700'>Category <select value={category} onChange={(event) => setCategory(event.target.value)} className='field'>{categories.map((item) => <option key={item} value={item}>{item.replaceAll('-', ' ')}</option>)}</select></label>
        <label className='block text-sm font-semibold text-slate-700'>Description <textarea value={description} onChange={(event) => setDescription(event.target.value)} className='field' rows='5' maxLength='2000' required /></label>
        <button disabled={loading} className='min-h-11 rounded-xl bg-red-700 px-5 text-sm font-semibold text-white disabled:opacity-60'>{loading ? 'Submitting…' : 'Submit safety report'}</button>
      </form>
    </div>
  )
}

export default SafetyReport
