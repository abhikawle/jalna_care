import PropTypes from 'prop-types'

const PageHeader = ({ title, description, action, centered = false }) => (
  <div className={`mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between ${centered ? 'sm:justify-center' : ''}`}>
    <div className={centered ? 'text-center' : ''}>
      <h1 className={`text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl ${centered ? 'mx-auto' : ''}`}>{title}</h1>
      {description && <p className={`mt-1.5 max-w-2xl text-sm leading-6 text-slate-600 ${centered ? 'mx-auto' : ''}`}>{description}</p>}
    </div>
    {action && <div className={`shrink-0 ${centered ? 'sm:absolute sm:right-0' : ''}`}>{action}</div>}
  </div>
)

PageHeader.propTypes = {
  title: PropTypes.string.isRequired,
  description: PropTypes.string,
  action: PropTypes.node,
  centered: PropTypes.bool,
}

export default PageHeader
