const plans = [
  {
    name: 'Free',
    price: '₹0',
    features: ['Physiotherapist profile listing', 'Appointment booking and management']
  },
  {
    name: 'Basic',
    price: '₹499',
    features: ['Free plan features', 'Video and home-visit appointments']
  },
  {
    name: 'Premium',
    price: '₹999',
    features: ['Basic plan features', 'Earnings and appointment analytics']
  }
]

const SubscriptionPlans = () => (
  <section className='mt-8'>
    <h2 className='mb-4 text-lg font-semibold text-gray-700'>Subscription Plans</h2>
    <div className='grid gap-3 md:grid-cols-3'>
      {plans.map((plan) => (
        <article key={plan.name} className='rounded border border-gray-200 bg-white p-4'>
          <div className='flex items-baseline justify-between gap-3'>
            <h3 className='font-semibold text-gray-800'>{plan.name}</h3>
            <p className='text-lg font-semibold text-primary'>{plan.price}<span className='text-xs font-normal text-gray-500'> / month</span></p>
          </div>
          <ul className='mt-3 space-y-2 text-sm text-gray-600'>
            {plan.features.map((feature) => <li key={feature}>{feature}</li>)}
          </ul>
        </article>
      ))}
    </div>
  </section>
)

export default SubscriptionPlans