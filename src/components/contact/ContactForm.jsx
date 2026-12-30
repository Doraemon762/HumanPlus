import {translate, useSiteLanguage} from '../../i18n'
import { useState } from 'react'
import { nav, site } from '../../data/site'

/* Web3Forms key — pulled from a Vite env var so the real key is never
   hard-coded in source or committed. See .env.example for setup. */
const ACCESS_KEY = import.meta.env.VITE_WEB3FORMS_ACCESS_KEY ?? ''
const IS_CONFIGURED =
  ACCESS_KEY.trim().length > 0 && ACCESS_KEY !== 'your_web3forms_access_key_here'

const INQUIRY_OPTIONS = [
  'Product & Purchase',
  'Research Collaboration',
  'Data Collection',
  'Other',
]
const PRODUCT_INTEREST_OPTIONS = nav
  .filter(item => item.label === 'Hardware' || item.label === 'Dataset')
  .flatMap(item => item.children.map(product => product.label))
const QUANTITY_OPTIONS = ['1–10', '10–50', '50–100', '100+', 'Not sure yet']

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function inquiryDraft(form) {
  const subject = `${translate(form.inquiry)} — ${translate(form.interestedIn)}`
  const details = [
    ['Full Name', form.fullName],
    ['Work Email', form.workEmail],
    ['Company / Institution', form.company],
    ['Country / Region', form.country],
    ['Estimated Quantity', form.inquiry === 'Product & Purchase' ? translate(form.estimatedQuantity) : ''],
  ]
    .filter(([, value]) => value.trim())
    .map(([label, value]) => `${translate(label)}: ${value.trim()}`)
  const body = [form.projectDetails.trim(), '', ...details].join('\n').replace(/\r?\n/g, '\r\n')
  return `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
}

function Field({ label, required, error, children }) {
  useSiteLanguage()
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-medium tracking-normal text-ink/80">
        {translate(label)}
        {required && <span className="ml-1 text-brand">{translate("*")}</span>}
      </span>
      {translate(children)}
      {error && <span className="mt-1.5 block text-xs text-[#b42318]">{translate(error)}</span>}
    </label>
  )
}

const inputCls =
  'w-full rounded-xl border border-line bg-white px-4 py-3 text-[15px] text-ink placeholder:text-ink/55 outline-none transition-colors duration-200 focus:border-brandLine focus:bg-white'

function SelectField({ label, required, error, placeholder, options, value, onChange }) {
  useSiteLanguage()
  return (
    <Field label={translate(label)} required={required} error={error}>
      <div className="relative">
        <select
          value={value}
          onChange={onChange}
          className={`${inputCls} appearance-none pr-10 ${value ? 'text-ink' : 'text-ink/55'}`}
        >
          <option value="" disabled>
            {translate(placeholder)}
          </option>
          {options.map((o) => (
            <option key={o} value={o} className="text-ink">
              {translate(o)}
            </option>
          ))}
        </select>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-ink/55"
        >{translate("▾")}</span>
      </div>
    </Field>
  )
}

export default function ContactForm() {
  useSiteLanguage()
  const [form, setForm] = useState({
    fullName: '',
    workEmail: '',
    company: '',
    country: '',
    interestedIn: '',
    inquiry: '',
    estimatedQuantity: '',
    projectDetails: '',
  })
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('idle') // idle | sending | success | error

  function update(key) {
    return (e) => setForm((f) => ({ ...f, [key]: e.target.value }))
  }

  function validate(v) {
    const e = {}
    if (!v.fullName.trim()) e.fullName = 'Please enter your full name.'
    if (!v.workEmail.trim()) e.workEmail = 'Please enter your work email.'
    else if (!EMAIL_RE.test(v.workEmail)) e.workEmail = 'Please enter a valid email address.'
    if (!v.interestedIn) e.interestedIn = 'Please select what you are interested in.'
    if (!v.inquiry) e.inquiry = 'Please select an inquiry type.'
    if (!v.projectDetails.trim()) e.projectDetails = 'Please tell us about your needs.'
    return e
  }

  async function handleSubmit(ev) {
    ev.preventDefault()
    const e = validate(form)
    setErrors(e)
    if (Object.keys(e).length) return

    if (status === 'sending') return
    if (!IS_CONFIGURED) {
      window.location.href = inquiryDraft(form)
      return
    }
    setStatus('sending')
    const payload = {
      access_key: ACCESS_KEY,
      subject: `New inquiry — ${form.inquiry} — ${form.fullName}`,
      from_name: 'HumanPlus Website',
      botcheck: '',
      'Full Name': form.fullName,
      'Work Email': form.workEmail,
      'Company / Institution': form.company,
      'Country / Region': form.country,
      'What are you interested in?': form.interestedIn,
      'Inquiry Type': form.inquiry,
      'Estimated Quantity': form.estimatedQuantity,
      'Project Details': form.projectDetails,
    }

    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload),
      })
      const data = await res.json()
      setStatus(res.ok && data.success ? 'success' : 'error')
    } catch {
      setStatus('error')
    }
  }

  function reset() {
    setForm({
      fullName: '',
      workEmail: '',
      company: '',
      country: '',
      interestedIn: '',
      inquiry: '',
      estimatedQuantity: '',
      projectDetails: '',
    })
    setErrors({})
    setStatus('idle')
  }

  if (status === 'success') {
    return (
      <div className="fade-in-up rounded-[24px] border border-line bg-white p-10 text-center shadow-[0_30px_80px_-40px_rgba(17,17,17,0.18)]">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-brand/10 text-brand">
          <svg
            width="26"
            height="26"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M20 6 9 17l-5-5" />
          </svg>
        </div>
        <h3 className="mt-5 font-black tracking-tight text-ink text-2xl">{translate("Thank you for reaching out.")}</h3>
        <p className="mt-3 leading-relaxed text-ink/70">{translate("Your message has been sent successfully.")}<br />{translate("We'll get back to you soon.")}</p>
        <button
          type="button"
          onClick={reset}
          className="mt-7 text-sm font-semibold text-brand transition-colors hover:text-brandDeep"
        >{translate("Send another inquiry")}</button>
      </div>
    )
  }

  const sending = status === 'sending'
  const showPurchase = form.inquiry === 'Product & Purchase'

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-[24px] border border-line bg-white p-8 shadow-[0_30px_80px_-40px_rgba(17,17,17,0.18)] md:p-10"
    >
      {status === 'error' && (
        <div className="mb-8 rounded-xl border border-[#b42318]/30 bg-[#b42318]/5 px-4 py-3 text-sm text-[#b42318]">{translate("Something went wrong. Please try again.")}</div>
      )}
      {/* ── Contact Details ── */}
      <div className="contact-details-group">
        <h3 className="text-base font-semibold tracking-tight text-ink/85">{translate("Contact details")}</h3>
        <div className="mt-6 grid gap-6 sm:grid-cols-2">
          <Field label={translate("Full Name")} required error={errors.fullName}>
            <input
              className={inputCls}
              value={form.fullName}
              onChange={update('fullName')}
              placeholder={translate("Your name")}
            />
          </Field>
          <Field label={translate("Work Email")} required error={errors.workEmail}>
            <input
              type="email"
              className={inputCls}
              value={form.workEmail}
              onChange={update('workEmail')}
              placeholder={translate("name@company.com")}
            />
          </Field>
          <Field label={translate("Company / Institution")} error={errors.company}>
            <input
              className={inputCls}
              value={form.company}
              onChange={update('company')}
              placeholder={translate("Company or institution name")}
            />
          </Field>
          <Field label={translate("Country / Region")} error={errors.country}>
            <input
              className={inputCls}
              value={form.country}
              onChange={update('country')}
              placeholder={translate("Country or region")}
            />
          </Field>
        </div>
      </div>

      {/* ── Inquiry ── */}
      <div className="mt-8">
        <h3 className="text-base font-semibold tracking-tight text-ink/85">{translate("Inquiry details")}</h3>
        <div className="mt-6 space-y-6">
          <SelectField
            label={translate("What are you interested in?")}
            required
            error={errors.interestedIn}
            placeholder={translate("Choose a product or area")}
            options={PRODUCT_INTEREST_OPTIONS}
            value={form.interestedIn}
            onChange={update('interestedIn')}
          />
          <SelectField
            label={translate("What can we help you with?")}
            required
            error={errors.inquiry}
            placeholder={translate("Choose how we can help")}
            options={INQUIRY_OPTIONS}
            value={form.inquiry}
            onChange={update('inquiry')}
          />
          {/* Dynamic purchase fields — smooth expand/collapse via .accordion-body */}
          <div className={`accordion-body contact-purchase-fields ${showPurchase ? 'open' : ''}`}>
            <div>
              <div className="pt-0">
                <SelectField
                  label={translate("Estimated Quantity")}
                  placeholder={translate("Choose an estimated quantity")}
                  options={QUANTITY_OPTIONS}
                  value={form.estimatedQuantity}
                  onChange={update('estimatedQuantity')}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Project Details ── */}
      <div className="mt-6">
        <Field label={translate("Project Details")} required error={errors.projectDetails}>
          <textarea
            rows={6}
            className={`${inputCls} resize-y leading-relaxed`}
            value={form.projectDetails}
            onChange={update('projectDetails')}
            placeholder={translate("Share your use case, timeline, and expected scale.")}
          />
        </Field>
      </div>

      {/* ── Submit ── */}
      <div className="mt-8 flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={sending}
          className="group inline-flex items-center gap-2 rounded-full bg-ink px-7 py-3 text-sm font-semibold text-white transition-colors duration-300 hover:bg-brand disabled:cursor-not-allowed disabled:opacity-60 focus-visible:ring-1 focus-visible:ring-brandLine"
        >
          {translate(!IS_CONFIGURED ? 'Open email draft' : sending ? 'Sending…' : 'Submit Inquiry')}
          {!sending && (
            <span
              aria-hidden="true"
              className="transition-transform duration-300 group-hover:translate-x-[3px]"
            >{translate("→")}</span>
          )}
        </button>
        {IS_CONFIGURED && (
          <p className="text-sm text-ink/70">
            {translate("Or email us at")} <a className="underline underline-offset-4" href={`mailto:${site.email}`}>{site.email}</a>
          </p>
        )}
      </div>
    </form>
  )
}
