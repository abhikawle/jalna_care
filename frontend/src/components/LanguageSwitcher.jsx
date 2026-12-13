import { useTranslation } from 'react-i18next'
import { setLanguage } from '../i18n'
import PropTypes from 'prop-types'

const LanguageSwitcher = ({ languages = ['en', 'hi', 'mr'] }) => {
  const { i18n, t } = useTranslation()
  const options = {
    en: t('english'),
    hi: t('hindi'),
    mr: t('marathi'),
  }

  return (
    <label className='flex min-h-12 items-center gap-2 rounded-xl border border-border bg-white px-3 text-sm text-textPrimary shadow-sm'>
      <span className='sr-only'>{t('language')}</span>
      <span aria-hidden='true'>Aa</span>
      <select
        aria-label={t('language')}
        value={i18n.language}
        onChange={(event) => setLanguage(event.target.value)}
        className='bg-transparent font-medium outline-none'
      >
        {languages.map((language) => <option key={language} value={language}>{options[language]}</option>)}
      </select>
    </label>
  )
}

LanguageSwitcher.propTypes = {
  languages: PropTypes.arrayOf(PropTypes.string),
}

export default LanguageSwitcher
