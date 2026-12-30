import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { supabase } from './supabase'

type Item = { title: string; description: string }
const WA = 'https://wa.me/8801411970086'
const services: Item[] = [
  { title: 'HR consultancy', description: 'Policies, documents, recruitment and performance support.' },
  { title: 'HR automation', description: 'Attendance, leave, overtime, payroll consolidation and dashboards.' },
  { title: 'Business automation', description: 'Inventory, purchase, approvals and reporting workflows.' },
  { title: 'Digital solutions', description: 'Websites, web apps and internal management tools.' },
]
const demos: Item[] = [
  { title: 'Attendance and leave', description: 'Demo in preparation. Daily entries become a monthly summary.' },
  { title: 'Payroll consolidation', description: 'Demo in preparation. Overtime and deductions in one sheet.' },
  { title: 'Recruitment tracker', description: 'Demo in preparation. Every candidate and stage in one view.' },
]

// Shows the saved copy first, then published database rows if Supabase answers.
function useContent(table: 'services' | 'projects', fallback: Item[]) {
  const [items, setItems] = useState(fallback)
  useEffect(() => {
    supabase.from(table).select('title,description').eq('published', true).order('sort_order')
      .then(({ data }) => { if (data?.length) setItems(data) })
  }, [table])
  return items
}

const Section = ({ id, title, children }: { id: string; title: string; children: ReactNode }) => (
  <section id={id} className="mx-auto max-w-6xl px-6 py-16"><h2 className="mb-7 text-3xl">{title}</h2>{children}</section>
)
const Cards = ({ items }: { items: Item[] }) => (
  <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-[repeat(auto-fit,minmax(240px,1fr))]">
    {items.map(i => <article key={i.title} className="card"><h3 className="text-xl">{i.title}</h3><p className="mt-2">{i.description}</p></article>)}
  </div>
)

function Inquiry() {
  const [status, setStatus] = useState('')
  const [busy, setBusy] = useState(false)
  async function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const f = Object.fromEntries(new FormData(form)) as Record<string, string>
    if (f.website) return // spam trap: people never see this field
    setBusy(true); setStatus('Sending…')
    try {
      const { error } = await supabase.from('inquiries').insert({ name: f.name.trim(), contact: f.contact.trim(), type: f.type, message: f.message.trim() })
      if (error) throw error
      form.reset(); setStatus('Your inquiry has been sent.')
    } catch { setStatus('Your inquiry wasn’t sent. Check each field or use WhatsApp.') }
    setBusy(false)
  }
  return (
    <form onSubmit={send} className="grid max-w-xl gap-4">
      <label>Your name<input name="name" required minLength={2} maxLength={80} className="field" /></label>
      <label>Email or phone<input name="contact" required minLength={5} maxLength={120} className="field" /></label>
      <label>Request type<select name="type" className="field"><option value="project">Project inquiry</option><option value="consultation">Consultation request</option></select></label>
      <label>Which task takes too long?<textarea name="message" required minLength={10} maxLength={2000} rows={4} className="field" /></label>
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px]" />
      <button className="btn b1" disabled={busy}>Send inquiry</button>
      <p role="status">{status}</p>
    </form>
  )
}

export default function App() {
  return (<>
    <header className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-6 py-4">
      <img src="/logo-clear.svg" alt="JS People & Process Solutions" className="w-72 max-w-full" />
      <nav className="flex gap-5">{['services', 'portfolio', 'founder', 'contact'].map(x => <a key={x} href={'#' + x} className="py-3 capitalize text-cyan-300">{x}</a>)}</nav>
    </header>
    <main>
      <div className="mx-auto max-w-6xl px-6 py-16">
        <h1 className="max-w-3xl text-5xl leading-tight md:text-6xl">Payroll in one day, not five</h1>
        <p className="my-6 max-w-2xl text-lg">In my own HR work, automation cut monthly attendance and salary processing from more than five days to one. I help businesses simplify their HR and everyday processes.</p>
        <div className="flex flex-wrap gap-4"><a className="btn b1" href="#contact">Discuss your process</a><a className="btn b2" href={WA}>Chat on WhatsApp</a></div>
      </div>
      <Section id="services" title="Services"><Cards items={useContent('services', services)} /></Section>
      <Section id="portfolio" title="Demo projects"><Cards items={useContent('projects', demos)} /></Section>
      <Section id="process" title="How we work"><ol className="list-decimal space-y-3 pl-6 text-lg"><li>We go through your current process.</li><li>I propose a scope, price and timeline.</li><li>I build it and we test it with sample data.</li><li>I hand it over and show your team how to use it.</li></ol></Section>
      <Section id="founder" title="Meet the founder">
        <div className="flex flex-wrap items-center gap-8">
          <img src="/founder.jpg" alt="Abdullah Al Amin" loading="lazy" className="w-80 max-w-full rounded-2xl" />
          <div className="flex-1 basis-80 space-y-3 text-lg"><h3 className="text-2xl">Abdullah Al Amin</h3><p>Founder & HR Technology Consultant, Mymensingh</p><p>7+ years in HR, administration and compliance, including remote recruitment for US clients. I build HR tools with Google Apps Script, Excel and Google Sheets.</p><a className="text-cyan-300 underline" href="https://www.linkedin.com/in/abdullahalaminhrprofessional96">LinkedIn profile</a></div>
        </div>
      </Section>
      <Section id="contact" title="Tell me which task takes too long"><p className="mb-6">Email <a className="text-cyan-300 underline" href="mailto:aminhrpp@gmail.com">aminhrpp@gmail.com</a> or use this form. Your details are used only to reply to you.</p><Inquiry /></Section>
    </main>
  </>)
}
