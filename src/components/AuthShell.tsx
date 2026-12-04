import Link from 'next/link';
import Logo from './ui/Logo';
export default function AuthShell({ title, sub, children, foot }: { title: string; sub?: string; children: React.ReactNode; foot?: React.ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[1fr_1.05fr]">
      <div className="flex flex-col justify-center px-6 py-12 sm:px-12 lg:px-20">
        <div className="mx-auto w-full max-w-md">
          <Logo className="mb-10 h-16 w-auto" />
          <h1 className="text-3xl font-bold">{title}</h1>
          {sub && <p className="mt-2 text-ink-3">{sub}</p>}
          <div className="mt-8">{children}</div>
          <div className="mt-8 text-sm text-ink-3">{foot}</div>
          <Link href="/" className="mt-10 inline-block text-sm font-semibold text-brand">← Back to website</Link>
        </div>
      </div>
      <div className="hero-dark relative hidden overflow-hidden p-16 text-white lg:flex lg:flex-col lg:justify-center">
        <div className="eyebrow mb-4">TimelineTuner</div>
        <h2 className="max-w-md text-4xl font-bold !text-white">Plan the date. Predict the date. Protect the date.</h2>
        <p className="mt-6 max-w-md text-white/85">Critical-path analysis, Monte Carlo forecasts and cost-aware recovery scenarios for every client project.</p>
        <div className="mt-12 max-w-sm rounded-xl border border-white/15 bg-white/5 p-5 backdrop-blur"><div className="text-xs font-bold uppercase tracking-wider text-brand-mid">Sample forecast</div><div className="mt-3 flex items-end gap-1.5">{[14, 28, 46, 70, 92, 80, 58, 36, 20, 10].map((h, i) => <i key={i} className="w-full rounded-t bg-brand/80" style={{ height: h }} />)}</div><div className="mt-3 flex justify-between text-xs text-white/70"><span>P50</span><span>P80</span><span>P90</span></div></div>
      </div>
    </div>
  );
}
