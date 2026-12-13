import { useCallback, useContext, useEffect, useState } from 'react'
import axios from 'axios'
import { toast } from 'react-toastify'
import { AppContext } from '../context/AppContextContext'
import PageHeader from '../components/PageHeader'

const emptyAddress = { label: 'Home', line1: '', line2: '', city: '', state: 'Maharashtra', taluka: '', village: '', zipcode: '', landmark: '', latitude: '', longitude: '', isDefault: false }
const emptyFamily = { name: '', relationship: '', dob: '', age: '', healthInformation: '', guardianConsent: false }

const PatientData = () => {
  const { backendUrl, token } = useContext(AppContext)
  const [addresses, setAddresses] = useState([])
  const [familyMembers, setFamilyMembers] = useState([])
  const [address, setAddress] = useState(emptyAddress)
  const [family, setFamily] = useState(emptyFamily)
  const [addressId, setAddressId] = useState(null)
  const [familyMemberId, setFamilyMemberId] = useState(null)

  const load = useCallback(async () => {
    try {
      const [addressResponse, familyResponse] = await Promise.all([
        axios.get(`${backendUrl}/api/patient/addresses`, { headers: { token } }),
        axios.get(`${backendUrl}/api/patient/family`, { headers: { token } })
      ])
      setAddresses(addressResponse.data.addresses || [])
      setFamilyMembers(familyResponse.data.familyMembers || [])
    } catch (error) {
      toast.error(error.response?.data?.message || error.message)
    }
  }, [backendUrl, token])

  useEffect(() => {
    if (token) load()
  }, [load, token])

  const saveAddress = async (event) => {
    event.preventDefault()
    try {
      const endpoint = addressId ? '/api/patient/addresses/update' : '/api/patient/addresses/add'
      const payload = addressId ? { addressId, address } : { address }
      const { data } = await axios.post(`${backendUrl}${endpoint}`, payload, { headers: { token } })
      if (data.success) {
        toast.success(addressId ? 'Saved address updated.' : 'Saved address added.')
        setAddress(emptyAddress)
        setAddressId(null)
        load()
      }
    } catch (error) {
      toast.error(error.response?.data?.message || error.message)
    }
  }

  const deleteAddress = async (addressId) => {
    await axios.post(`${backendUrl}/api/patient/addresses/delete`, { addressId }, { headers: { token } })
    load()
  }

  const saveFamily = async (event) => {
    event.preventDefault()
    try {
      const { data } = await axios.post(`${backendUrl}/api/patient/family/save`, { familyMemberId, familyMember: family }, { headers: { token } })
      if (data.success) {
        toast.success(familyMemberId ? 'Family profile updated.' : 'Family profile saved.')
        setFamily(emptyFamily)
        setFamilyMemberId(null)
        load()
      }
    } catch (error) {
      toast.error(error.response?.data?.message || error.message)
    }
  }

  const deleteFamily = async (familyMemberId) => {
    await axios.post(`${backendUrl}/api/patient/family/delete`, { familyMemberId }, { headers: { token } })
    load()
  }

  const useLocation = () => {
    if (!navigator.geolocation) return toast.error('Live location is not supported.')
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => setAddress((current) => ({ ...current, latitude: String(coords.latitude), longitude: String(coords.longitude) })),
      () => toast.error('Location permission was denied or unavailable.')
    )
  }

  return (
    <div className='mx-auto max-w-5xl space-y-6'>
      <PageHeader title='Addresses and family' description='Manage saved locations and family profiles used for appointment requests.' />
      <section className='grid gap-5 lg:grid-cols-2'>
        <form onSubmit={saveAddress} className='space-y-3 rounded-2xl border border-slate-200 bg-white p-5'>
          <h2 className='font-semibold text-slate-900'>Add saved address</h2>
          <select value={address.label} onChange={(event) => setAddress({ ...address, label: event.target.value })} className='field'><option>Home</option><option>Work</option><option>Other</option></select>
          <input value={address.line1} onChange={(event) => setAddress({ ...address, line1: event.target.value })} placeholder='Address line 1' className='field' required />
          <input value={address.line2} onChange={(event) => setAddress({ ...address, line2: event.target.value })} placeholder='Address line 2' className='field' />
          <div className='grid grid-cols-2 gap-3'><input value={address.city} onChange={(event) => setAddress({ ...address, city: event.target.value })} placeholder='City' className='field' required /><input value={address.zipcode} onChange={(event) => setAddress({ ...address, zipcode: event.target.value })} placeholder='PIN code' className='field' required /></div>
          <div className='grid grid-cols-2 gap-3'><input value={address.state} onChange={(event) => setAddress({ ...address, state: event.target.value })} placeholder='State' className='field' /><input value={address.landmark} onChange={(event) => setAddress({ ...address, landmark: event.target.value })} placeholder='Landmark' className='field' /></div>
          <div className='grid grid-cols-2 gap-3'><input type='number' step='any' value={address.latitude} onChange={(event) => setAddress({ ...address, latitude: event.target.value })} placeholder='Latitude' className='field' /><input type='number' step='any' value={address.longitude} onChange={(event) => setAddress({ ...address, longitude: event.target.value })} placeholder='Longitude' className='field' /></div>
          <button type='button' onClick={useLocation} className='min-h-10 rounded-xl border border-primary px-4 text-sm font-semibold text-primary'>Use current location</button>
          <label className='flex items-center gap-2 text-sm'><input type='checkbox' checked={address.isDefault} onChange={(event) => setAddress({ ...address, isDefault: event.target.checked })} />Set as default</label>
          <button className='min-h-11 w-full rounded-xl bg-primary font-semibold text-white'>Save address</button>
        </form>
        <form onSubmit={saveFamily} className='space-y-3 rounded-2xl border border-slate-200 bg-white p-5'>
          <h2 className='font-semibold text-slate-900'>Add family member</h2>
          <input value={family.name} onChange={(event) => setFamily({ ...family, name: event.target.value })} placeholder='Full name' className='field' required />
          <input value={family.relationship} onChange={(event) => setFamily({ ...family, relationship: event.target.value })} placeholder='Relationship' className='field' />
          <div className='grid grid-cols-2 gap-3'><input type='number' min='0' max='120' value={family.age} onChange={(event) => setFamily({ ...family, age: event.target.value })} placeholder='Age' className='field' /><input type='date' value={family.dob} onChange={(event) => setFamily({ ...family, dob: event.target.value })} className='field' /></div>
          {Number(family.age) < 18 && family.age !== '' && <label className='flex items-center gap-2 text-sm'><input type='checkbox' checked={family.guardianConsent} onChange={(event) => setFamily({ ...family, guardianConsent: event.target.checked })} />Guardian consent for minor</label>}
          <textarea value={family.healthInformation} onChange={(event) => setFamily({ ...family, healthInformation: event.target.value })} placeholder='Relevant health information (optional)' className='field' rows='3' maxLength='2000' />
          <button className='min-h-11 w-full rounded-xl bg-primary font-semibold text-white'>Save family member</button>
        </form>
      </section>
      <section className='grid gap-5 lg:grid-cols-2'>
        <div className='rounded-2xl border border-slate-200 bg-white p-5'><h2 className='font-semibold text-slate-900'>Saved addresses</h2><div className='mt-3 space-y-2'>{addresses.map((item) => <article key={item._id} className='rounded-xl border p-3 text-sm'><p className='font-semibold'>{item.label}{item.isDefault ? ' · Default' : ''}</p><p>{item.line1}, {item.city}, {item.state} {item.zipcode}</p><div className='mt-2 flex gap-3'><button type='button' onClick={() => { setAddressId(item._id); setAddress({ ...emptyAddress, ...item }) }} className='text-primary'>Edit</button><button type='button' onClick={() => deleteAddress(item._id)} className='text-red-700'>Delete</button></div></article>)}</div></div>
        <div className='rounded-2xl border border-slate-200 bg-white p-5'><h2 className='font-semibold text-slate-900'>Family profiles</h2><div className='mt-3 space-y-2'>{familyMembers.map((item) => <article key={item._id} className='rounded-xl border p-3 text-sm'><p className='font-semibold'>{item.name}</p><p>{item.relationship || 'Family member'}{item.age !== null ? ` · ${item.age} years` : ''}</p><div className='mt-2 flex gap-3'><button type='button' onClick={() => { setFamilyMemberId(item._id); setFamily({ name: item.name || '', relationship: item.relationship || '', dob: item.dob || '', age: item.age ?? '', healthInformation: item.healthInformation || '', guardianConsent: item.guardianConsent !== false }) }} className='text-primary'>Edit</button><button type='button' onClick={() => deleteFamily(item._id)} className='text-red-700'>Remove</button></div></article>)}</div></div>
      </section>
    </div>
  )
}

export default PatientData
