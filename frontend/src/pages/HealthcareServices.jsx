import { useEffect, useState } from 'react'
import axios from 'axios'
import PageHeader from '../components/PageHeader'

const HealthcareServices = () => {
  const backendUrl = import.meta.env.VITE_BACKEND_URL
  const [professionals, setProfessionals] = useState([])
  const [laboratories, setLaboratories] = useState([])
  const [pharmacies, setPharmacies] = useState([])
  const [memberships, setMemberships] = useState([])
  const [hospitals, setHospitals] = useState([])

  useEffect(() => {
    Promise.all([
      axios.get(`${backendUrl}/api/expansion/professionals`).then(({ data }) => setProfessionals(data.professionals || [])).catch(() => setProfessionals([])),
      axios.get(`${backendUrl}/api/expansion/laboratories`).then(({ data }) => setLaboratories(data.laboratories || [])).catch(() => setLaboratories([])),
      axios.get(`${backendUrl}/api/expansion/pharmacies`).then(({ data }) => setPharmacies(data.pharmacies || [])).catch(() => setPharmacies([])),
      axios.get(`${backendUrl}/api/expansion/memberships`).then(({ data }) => setMemberships(data.memberships || [])).catch(() => setMemberships([])),
      axios.get(`${backendUrl}/api/expansion/hospitals`).then(({ data }) => setHospitals(data.hospitals || [])).catch(() => setHospitals([]))
    ])
  }, [backendUrl])

  const sections = [
    ['Doctors and clinics', professionals],
    ['Laboratories', laboratories],
    ['Pharmacies', pharmacies],
    ['Healthcare memberships', memberships],
    ['Hospitals and surgery centres', hospitals]
  ]

  return (
    <div className='mx-auto max-w-5xl space-y-5'>
      <PageHeader title='Additional healthcare services' description='Future expansion services remain clearly marked until verified providers and credentials are available.' />
      {sections.map(([title, items]) => (
        <section key={title} className='rounded-2xl border border-slate-200 bg-white p-5'>
          <h2 className='font-semibold text-slate-900'>{title}</h2>
          {items.length === 0 ? <p className='mt-3 text-sm text-slate-500'>No verified services are currently published.</p> :
            <div className='mt-3 grid gap-3 md:grid-cols-2'>{items.map((item) => <article key={item._id} className='rounded-xl border p-4 text-sm'><p className='font-semibold'>{item.name}</p>{item.consultationFee !== undefined && <p className='text-slate-600'>Consultation fee: ₹{item.consultationFee}</p>}</article>)}</div>}
        </section>
      ))}
    </div>
  )
}

export default HealthcareServices
