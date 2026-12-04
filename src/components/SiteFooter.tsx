import Link from 'next/link';
import Logo from './ui/Logo';
import { IDEAL, PRODUCTS, NAV } from '@/lib/content';
import NewsletterForm from './NewsletterForm';

const Col = ({ title, links }: { title: string; links: [string, string][] }) => (
  <div><h6 className="mb-4 text-sm font-bold uppercase tracking-wider text-brand-mid">{title}</h6><ul className="space-y-2.5">{links.map(([h, l]) => <li key={h + l}><Link href={h} className="text-[15px] text-white/85 hover:text-white">{l}</Link></li>)}</ul></div>
);
export default function SiteFooter() {
  return (
    <footer className="hero-dark text-white">
      <div className="wrap py-16">
        <div className="grid gap-12 lg:grid-cols-[1.1fr_2fr]">
          <div>
            <Logo chip className="h-14 w-auto" />
            <p className="mt-6 max-w-sm text-[15px] leading-7 text-white/80">TimelineTuner gives agencies a no-code way to analyse project timelines, predict delivery dates and find faster, lower-risk plans.</p>
            <h6 className="mb-3 mt-8 text-sm font-bold uppercase tracking-wider text-brand-mid">Sign up for our newsletter</h6>
            <NewsletterForm />
          </div>
          <div className="grid grid-cols-2 gap-8 md:grid-cols-3 xl:grid-cols-5">
            <Col title="Company" links={[['/about', 'About TimelineTuner'], ['/trust-and-security', 'Trust and Security'], ['/case-studies', 'Case Studies'], ['/resources', 'Journal'], ['/careers', 'Careers'], ['/contact', 'Contact Us'], ['/contact', 'Customer Support']]} />
            <Col title="Product" links={PRODUCTS.map(p => [`/products/${p.slug}`, `TimelineTuner ${p.name}`] as [string, string])} />
            <Col title="Resources" links={[['/case-studies', 'Case Studies'], ['/resources', 'Planning Playbook'], ['/resources', 'Why Timelines Slip'], ['/resources', 'Estimating with Ranges'], ['/compare/spreadsheets', 'TimelineTuner vs. Spreadsheets'], ['/faqs', 'FAQs']]} />
            <Col title="Ideal Projects" links={IDEAL.map(i => [`/ideal-projects/${i.slug}`, i.name] as [string, string])} />
            <Col title="Solutions" links={[...NAV.solutions.stakeholders, ...NAV.solutions.features, ...NAV.solutions.types.slice(0, 3)].map(l => [l.href, l.label] as [string, string])} />
          </div>
        </div>
        <div className="mt-14 flex flex-col justify-between gap-3 border-t border-white/15 pt-6 text-sm text-white/70 md:flex-row">
          <div className="flex gap-6"><Link href="/privacy-policy" className="hover:text-white">Privacy Policy</Link><Link href="/trust-and-security" className="hover:text-white">Security</Link></div>
          <div>© Copyright {new Date().getFullYear()} TimelineTuner</div>
        </div>
      </div>
    </footer>
  );
}
