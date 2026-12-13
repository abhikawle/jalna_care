import { useContext, useState } from 'react'
import axios from 'axios'
import { toast } from 'react-toastify'
import PageHeader from '../components/PageHeader'
import { AppContext } from '../context/AppContextContext'

const Privacy = () => {
  const { backendUrl, token } = useContext(AppContext)
  const [grantMedical, setGrantMedical] = useState(false)
  const [grantLocation, setGrantLocation] = useState(false)

  const recordConsent = async (type, granted) => {
    try {
      await axios.post(`${backendUrl}/api/patient/consent`, { type, version: '2026-12-draft-v1', granted }, { headers: { token } })
      toast.success('Consent preference recorded.')
    } catch (error) {
      toast.error(error.response?.data?.message || error.message)
    }
  }

  return (
  <div className='mx-auto max-w-3xl space-y-5'>
    <PageHeader title='Privacy, terms and medical disclaimer' description='Draft policies for later legal approval.' />
    <section className='space-y-3 rounded-2xl border border-slate-200 bg-white p-5 text-sm leading-6 text-slate-700'>
      <h2 className='text-lg font-semibold text-slate-900'>Privacy Policy</h2>
      <p>      RehabSphere may process account, appointment, location and consent information to provide and improve healthcare appointment services. Data should be used only for authorized service delivery, safety and legal obligations.</p>
      <h2 className='text-lg font-semibold text-slate-900'>Terms and Conditions</h2>
      <p>Users are responsible for accurate booking information. Physiotherapists are independently responsible for professional scope and compliance. Final terms require qualified legal review.</p>
      <h2 className='text-lg font-semibold text-slate-900'>Medical Disclaimer</h2>
      <p>Information on this platform does not replace an assessment or advice from a qualified healthcare professional. Seek professional care for persistent or worsening symptoms.</p>
      <h2 className='text-lg font-semibold text-slate-900'>Emergency Disclaimer</h2>
      <p>      RehabSphere is not an emergency medical service. Contact local emergency services for immediate danger or a medical emergency.</p>
      <div className='grid gap-3 sm:grid-cols-2'>
        <label className='flex items-center justify-between gap-3 rounded-xl border p-3'><span>Medical information sharing consent</span><input type='checkbox' checked={grantMedical} onChange={(event) => { setGrantMedical(event.target.checked); recordConsent('medical-information-sharing', event.target.checked) }} /></label>
        <label className='flex items-center justify-between gap-3 rounded-xl border p-3'><span>Location permission consent</span><input type='checkbox' checked={grantLocation} onChange={(event) => { setGrantLocation(event.target.checked); recordConsent('location-sharing', event.target.checked) }} /></label>
      </div>
    </section>
  </div>
  )
}

export default Privacy
