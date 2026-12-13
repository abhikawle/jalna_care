import { useContext, useState } from 'react'
import axios from 'axios'
import { toast } from 'react-toastify'
import { useNavigate } from 'react-router-dom'
import { AppContext } from '../context/AppContextContext'
import { specialityData } from '../assets/assets'

const initialAddress = { line1: '', line2: '', city: '', state: 'Maharashtra', zipcode: '', taluka: '', village: '' }

const DoctorRegister = () => {
  const { backendUrl, districts, talukas } = useContext(AppContext)
  const navigate = useNavigate()
  const [form, setForm] = useState({
    name: '', email: '', password: '', confirmPassword: '', phoneNumber: '', registrationNumber: '', gender: '', speciality: '', degree: '',
    experience: '', about: '', fees: '', clinicName: '', providerType: 'individual', latitude: '', longitude: '',
    consultationModes: ['in-clinic', 'home-visit'], homeVisitAvailable: true, homeVisitFee: '0', serviceRadius: '15', sameDayAvailable: false
  })
  const [address, setAddress] = useState(initialAddress)
  const [image, setImage] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [locationStatus, setLocationStatus] = useState('')

  const updateForm = (event) => setForm({ ...form, [event.target.name]: event.target.value })
  const updateAddress = (event) => {
    const nextAddress = { ...address, [event.target.name]: event.target.value }
    if (event.target.name === 'city') {
      nextAddress.taluka = ''
      nextAddress.village = ''
    }
    setAddress(nextAddress)
  }
  const toggleMode = (mode) => setForm({
    ...form,
    consultationModes: form.consultationModes.includes(mode)
      ? form.consultationModes.filter((item) => item !== mode)
      : [...form.consultationModes, mode]
  })

  const captureLocation = () => {
    if (!navigator.geolocation) return setLocationStatus('Location is not supported by this browser.')
    setLocationStatus('Requesting clinic location...')
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setForm((previous) => ({ ...previous, latitude: coords.latitude, longitude: coords.longitude }))
        setLocationStatus('Clinic location saved.')
      },
      () => setLocationStatus('Allow location access to offer nearby discovery.'),
      { enableHighAccuracy: true, timeout: 10000 }
    )
  }

  const onSubmit = async (event) => {
    event.preventDefault()
    if (form.password.length < 8) return toast.error('Password must be at least 8 characters.')
    if (form.password !== form.confirmPassword) return toast.error('Passwords do not match.')
    if (!/^[6-9]\d{9}$/.test(form.phoneNumber.replace(/\D/g, ''))) return toast.error('Enter a valid 10-digit Indian phone number.')
    if (Number(form.fees) <= 0) return toast.error('Enter valid consultation fees.')
    if (Number(form.experience) < 0 || form.experience === '') return toast.error('Enter valid experience in years.')
    if (!address.line1 || !address.city || !address.village || !/^\d{6}$/.test(address.zipcode)) return toast.error('Complete the clinic address with a valid Maharashtra district and PIN code.')
    if (!image) return toast.error('Please select a profile image.')
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(image.type) || image.size > 5 * 1024 * 1024) return toast.error('Use a JPG, PNG, or WebP image under 5 MB.')
    if (!form.consultationModes.length) return toast.error('Select at least one consultation mode.')

    const formData = new FormData()
    Object.entries(form).forEach(([key, value]) => {
      if (key !== 'consultationModes' && key !== 'sameDayAvailable' && key !== 'homeVisitAvailable' && key !== 'registrationNumber') formData.append(key, value)
    })
    formData.append('clinicLicenseNumber', form.registrationNumber)
    form.consultationModes.forEach((mode) => formData.append('consultationModes', mode))
    formData.append('sameDayAvailable', form.sameDayAvailable)
    formData.append('homeVisitAvailable', true)
    formData.append('district', address.city)
    formData.append('taluka', address.taluka)
    formData.append('village', address.village)
    formData.append('latitude', form.latitude)
    formData.append('longitude', form.longitude)
    formData.append('address', JSON.stringify(address))
    formData.append('clinicAddress', JSON.stringify(address))
    formData.append('image', image)

    try {
      setSubmitting(true)
      const { data } = await axios.post(`${backendUrl}/api/doctor/register`, formData)
      if (!data.success) return toast.error(data.message || 'Registration failed.')
      toast.success('Registration submitted successfully. Your provider application is pending admin verification.')
      navigate('/login')
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to submit registration. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={onSubmit} className='py-8 max-w-4xl mx-auto text-sm text-textMuted'>
      <div className='border rounded-xl shadow-sm p-6 sm:p-8'>
        <h1 className='text-2xl font-semibold text-gray-800'>Register as a Physiotherapist</h1>
        <p className='mt-1 mb-7'>Submit your provider details for admin verification.</p>

        <h2 className='text-lg font-medium text-gray-800 border-b pb-2 mb-4'>Personal information</h2>
        <div className='grid sm:grid-cols-2 gap-4'>
          <label>Full name<input name='name' value={form.name} onChange={updateForm} required className='field' /></label>
          <label>Email<input name='email' type='email' value={form.email} onChange={updateForm} required className='field' /></label>
          <label>Password<input name='password' type='password' minLength='8' value={form.password} onChange={updateForm} required className='field' /></label>
          <label>Confirm password<input name='confirmPassword' type='password' value={form.confirmPassword} onChange={updateForm} required className='field' /></label>
          <label>Phone number<input name='phoneNumber' type='tel' value={form.phoneNumber} onChange={updateForm} required className='field' /></label>
          <label>Registration number<input name='registrationNumber' value={form.registrationNumber} onChange={updateForm} className='field' /></label>
          <label>Gender<select name='gender' value={form.gender} onChange={updateForm} required className='field'><option value=''>Select gender</option><option value='female'>Female</option><option value='male'>Male</option></select></label>
          <label>Profile image<input type='file' accept='image/jpeg,image/png,image/webp' onChange={(event) => setImage(event.target.files[0])} required className='field' /></label>
        </div>

        <h2 className='text-lg font-medium text-gray-800 border-b pb-2 mt-8 mb-4'>Professional information</h2>
        <div className='grid sm:grid-cols-2 gap-4'>
          <label>Speciality<select name='speciality' value={form.speciality} onChange={updateForm} required className='field'><option value=''>Choose physiotherapy category</option>{specialityData.map(({ speciality }) => <option key={speciality} value={speciality}>{speciality}</option>)}</select></label>
          <label>Qualification<input name='degree' value={form.degree} onChange={updateForm} required className='field' /></label>
          <label>Experience (years)<input name='experience' type='number' min='0' value={form.experience} onChange={updateForm} required className='field' /></label>
          <label>Consultation fees<input name='fees' type='number' min='1' step='0.01' value={form.fees} onChange={updateForm} required className='field' /></label>
          <label className='sm:col-span-2'>About / Bio<textarea name='about' value={form.about} onChange={updateForm} required rows='4' className='field' /></label>
        </div>

        <h2 className='text-lg font-medium text-gray-800 border-b pb-2 mt-8 mb-4'>Clinic information</h2>
        <div className='grid sm:grid-cols-2 gap-4'>
          <label>Clinic name<input name='clinicName' value={form.clinicName} onChange={updateForm} required className='field' /></label>
          <label>Provider type<select name='providerType' value={form.providerType} onChange={updateForm} className='field'><option value='individual'>Individual</option><option value='clinic'>Clinic</option></select></label>
          <label>Address line 1<input name='line1' value={address.line1} onChange={updateAddress} required className='field' /></label>
          <label>Address line 2<input name='line2' value={address.line2} onChange={updateAddress} className='field' /></label>
          <label>District<select name='city' value={address.city} onChange={updateAddress} required className='field'><option value=''>Select district</option>{districts.map((district) => <option key={district._id} value={district.name}>{district.name}</option>)}</select></label>
          <label>Taluka<select name='taluka' value={address.taluka} onChange={updateAddress} disabled={!address.city} required className='field'><option value=''>Select taluka</option>{talukas.filter((item) => districts.find((district) => district.name === address.city)?._id === item.districtId).map((item) => <option key={item._id} value={item.name}>{item.name}</option>)}</select></label>
          <label>State<input value='Maharashtra' readOnly className='field bg-gray-100' /></label>
          <label>Locality / town<input name='village' value={address.village} onChange={updateAddress} required className='field' /></label>
          <label>PIN code<input name='zipcode' inputMode='numeric' pattern='[0-9]{6}' value={address.zipcode} onChange={updateAddress} required className='field' /></label>
        </div>

        <h2 className='text-lg font-medium text-gray-800 border-b pb-2 mt-8 mb-4'>Provider information</h2>
        <div className='flex flex-wrap items-end gap-4'>
          {['in-clinic', 'video'].map((mode) => <label key={mode} className='flex items-center gap-2'><input type='checkbox' checked={form.consultationModes.includes(mode)} onChange={() => toggleMode(mode)} />{mode}</label>)}
          <p className='self-center rounded bg-teal-50 px-3 py-2 font-medium text-teal-800'>Home visits available for every physiotherapist</p>
          <label>Home visit fee<input name='homeVisitFee' type='number' min='0' value={form.homeVisitFee} onChange={updateForm} className='field' /></label>
          <label>Home service radius (km)<input name='serviceRadius' type='number' min='1' value={form.serviceRadius} onChange={updateForm} className='field' /></label>
          <div className='sm:col-span-2'><button type='button' onClick={captureLocation} className='rounded border border-emerald-700 px-4 py-2 text-emerald-800'>Use clinic GPS location</button><p className='mt-2 text-xs text-gray-500'>{locationStatus || 'Save your clinic location so nearby patients can find you.'}</p></div>
          <label className='flex items-center gap-2'><input type='checkbox' name='sameDayAvailable' checked={form.sameDayAvailable} onChange={(event) => setForm({ ...form, sameDayAvailable: event.target.checked })} />Same-day availability</label>
        </div>

        <button disabled={submitting} className='bg-primary text-white px-8 py-3 rounded-md mt-8 disabled:opacity-60'>{submitting ? 'Submitting...' : 'Submit provider application'}</button>
      </div>
    </form>
  )
}

export default DoctorRegister
