import Link from 'next/link';
import { ShieldCheck, Lock, Cpu, FileCheck2, ArrowRight } from 'lucide-react';
import Globe from '@/components/ui/Globe';
import RotatingText from '@/components/RotatingText';
import Reveal from '@/components/ui/Reveal';
import Accordion from '@/components/ui/Accordion';
import Carousel from '@/components/ui/Carousel';
import ProductMock from '@/components/ui/ProductMock';
import { ArtCard, CtaBand, FaqGroups, QuoteCard, SectionHead } from '@/components/Blocks';
import { HOME_FAQ, PERSONAS, STORIES, PRODUCTS } from '@/lib/content';

const SEGMENTS = ['Creative studios', 'Growth agencies', 'Web & app agencies', 'Brand consultancies', 'Content teams', 'Performance marketing', 'Product studios', 'PR & comms', 'Freelance consultants', 'Experience design', 'SEO agencies', 'Video production'];

export default function Home() {
  return (
    <>
      {/* 1 · Hero */}
      <section className="hero-dark relative overflow-hidden pb-24 pt-40 text-white md:pt-48">
        <div className="pointer-events-none absolute -right-40 top-16 hidden h-[760px] w-[760px] opacity-90 md:block"><Globe /></div>
        <div className="wrap relative">
          <div className="eyebrow !text-brand">AI timeline planning and prediction software</div>
          <h1 className="h1 mt-6 max-w-2xl !text-white">
            <span className="block min-h-[1.15em]"><RotatingText words={['Optimize', 'De-risk', 'Recover', 'Monitor', 'Adapt', 'Accelerate']} /></span>
            your project
          </h1>
          <p className="mt-8 max-w-[680px] text-[17px] leading-8 text-white/90">TimelineTuner automates ‘what-if’ exploration for your project plans. Test delivery strategies, quantify risk and find the cheapest way to hit a date — whether you’re quoting new work or rescuing a launch in flight.</p>
          <Link href="/demo" className="btn btn-solid mt-10 !px-8 !py-5 text-base">Get a demo of TimelineTuner <ArrowRight size={18} /></Link>
          <div className="mt-20 w-full max-w-[352px] rounded-lg border border-brand bg-ink-2/80 p-8 backdrop-blur">
            <div className="text-[13px] font-bold uppercase tracking-wider">Every forecast runs up to</div>
            <div className="mt-3 flex items-baseline gap-2"><span className="text-6xl font-bold text-brand">3,000</span><span className="text-xl font-bold text-brand">simulations</span></div>
            <div className="mt-3 text-[13px] font-bold uppercase leading-6 tracking-wider">of your delivery plan, on every run</div>
          </div>
        </div>
      </section>

      {/* 2 · Segments marquee */}
      <section className="bg-gradient-to-b from-[#d3dbea] to-white pb-20 pt-24">
        <div className="wrap text-center"><div className="eyebrow-dark">Built for agencies, studios and independent consultants</div></div>
        <div className="fade-mask mt-12 overflow-hidden">
          <div className="flex w-max animate-marquee gap-16 whitespace-nowrap">
            {[...SEGMENTS, ...SEGMENTS].map((s, i) => <span key={i} className="text-2xl font-bold tracking-tight text-ink-2/55">{s}</span>)}
          </div>
        </div>
      </section>

      {/* 3 · Purpose-built */}
      <section className="section">
        <div className="wrap">
          <SectionHead title="TimelineTuner is AI purpose-built for agencies" lead="From the first proposal to launch day, TimelineTuner helps you build stronger plans, stress-test options and make faster decisions with critical-path analytics, Monte Carlo forecasting and cost-aware scenario search." />
          <div className="mt-14 grid gap-x-4 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
            {[['Automate Optimization', 'Find the best way to deliver — Tune searches the time–cost trade-off and shows exactly which tasks to compress.'], ['Identify and Mitigate Risks', 'Anticipate trouble before it hits your date. Monitor health and spot slipping or fragile tasks early.'], ['Recover or Accelerate Projects', 'Model constraints and uncover how to recover from delays or fast-track delivery with the least added spend.'], ['Integrate Project Controls', 'See how every scheduling decision affects milestones and the delivery date before you commit to a plan.']].map(([t, d], i) => (
              <Reveal key={t} delay={i * 80}><ArtCard title={t} kind={i} /><p className="mt-5 text-[16px] leading-7">{d}</p></Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 4 · Featured quote */}
      <section className="pb-20">
        <div className="wrap"><Reveal className="card mx-auto px-6 py-14 text-center md:px-24">
          <div className="mx-auto mb-6 flex items-center justify-center gap-8"><span className="text-8xl font-black leading-none text-brand/15">“</span><div className="grid h-20 w-20 place-items-center rounded-full bg-gradient-to-br from-brand to-ink-2 text-2xl font-bold text-white">DL</div><span className="text-8xl font-black leading-none text-brand/15">”</span></div>
          <div className="text-sm font-bold text-brand">Head of Delivery, 40-person digital agency (illustrative persona)</div>
          <p className="mx-auto mt-6 max-w-2xl text-2xl font-bold leading-9 text-ink-2">"I don’t want one plan and one date. I want to see the options, what each one costs and the odds of keeping my promise."</p>
          <div className="mx-auto mt-8 inline-block rounded bg-paper-2 px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-ink-mute">Design target — not a customer testimonial</div>
        </Reveal></div>
      </section>

      {/* 5 · Meet TimelineTuner */}
      <section className="section">
        <div className="wrap">
          <SectionHead eyebrow="Timeline planning software" title={<>Meet TimelineTuner<br />AI for project planning and prediction</>} lead="At its core, TimelineTuner is a no-code workspace that helps you build better plans with reduced risk, keep projects on track and protect margin. It scales from a single freelance engagement to a full agency portfolio." />
          <div className="mt-14 grid items-start gap-10 lg:grid-cols-[1.35fr_1fr]">
            <Reveal className="rounded-2xl bg-[#e9edfe] p-6 md:p-12"><ProductMock /><div className="h-8" /></Reveal>
            <Accordion items={[
              { title: 'TimelineTuner Tune', content: <div><p>Find the fastest, lowest-cost way to deliver. Tune works from a simple task list or a CSV exported from your planning tool.</p><p className="mt-4">Explore:</p><ul className="mt-2 space-y-2 text-brand underline"><li><Link href="/solutions/scenario-generation">What is scenario generation?</Link></li><li><Link href="/solutions/ai-briefings">AI briefings</Link></li><li><Link href="/solutions/targeted-tuning">Targeted tuning</Link></li></ul><Link href="/products/tune" className="btn btn-solid mt-6">Learn more: Tune</Link></div> },
              { title: 'TimelineTuner Analyze', content: <div><p>Catch risk before it costs you with critical-path analytics and schedule-quality checks across every project.</p><ul className="mt-3 space-y-2 text-brand underline"><li><Link href="/solutions/schedule-quality">Schedule quality</Link></li><li><Link href="/solutions/project-performance">Project performance</Link></li><li><Link href="/solutions/portfolio-performance">Portfolio performance</Link></li></ul><Link href="/products/analyze" className="btn btn-solid mt-6">Learn more: Analyze</Link></div> },
              { title: 'TimelineTuner Forecast', content: <div><p>Predict the finish date at 50%, 80% and 90% confidence with Monte Carlo simulation, and see which tasks truly drive delivery.</p><Link href="/products/forecast" className="btn btn-solid mt-6">Learn more: Forecast</Link></div> },
              { title: `TimelineTuner Blueprint (${PRODUCTS[3].comingSoon ? 'Coming soon' : ''})`, content: <div><p>Generate a baseline plan from a brief, then refine it. Blueprint is on the roadmap and not yet available.</p><Link href="/products/blueprint" className="btn btn-solid mt-6">Learn more: Blueprint</Link></div> },
            ]} />
          </div>
        </div>
      </section>

      {/* 6 · Project types */}
      <section className="section">
        <div className="wrap">
          <SectionHead title="Proven across project types" lead="Whether you’re shipping a website, launching a campaign or migrating a platform, TimelineTuner adapts to the complexity, constraints and goals of your work." />
          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {[['Creative & marketing', 'creative-marketing', 'Designed for campaigns and creative programmes:', 'launches, rebrands, content sprints, events and always-on retainers.'], ['Digital product', 'digital-product', 'Ideal for builds and integrations:', 'websites, apps, CMS rollouts, platform migrations and release plans.'], ['Professional services', 'professional-services', 'Built to handle complex engagements:', 'transformation programmes, audits, implementations and advisory work.']].map(([t, s, b, d], i) => (
              <Reveal key={s} delay={i * 90}>
                <Link href={`/solutions/${s}`} className="block">
                  <div className="relative aspect-[8/7] overflow-hidden rounded-xl shadow-card transition hover:-translate-y-1" style={{ background: ['linear-gradient(160deg,#1f3a6b,#6878ff)', 'linear-gradient(160deg,#0a1623,#3d52c9)', 'linear-gradient(160deg,#15294a,#8a97ff)'][i] }}>
                    <svg viewBox="0 0 100 88" className="absolute inset-0 h-full w-full opacity-35"><g fill="#fff">{[0, 1, 2, 3, 4, 5].map(r => <rect key={r} x={6 + r * 9} y={8 + r * 10} width={40 - r * 3} height="5" rx="2.5" opacity={0.25 + r * 0.1} />)}</g></svg>
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-8 pt-24 text-xl font-bold uppercase text-white">{t} projects →</div>
                  </div>
                  <p className="mt-5 leading-7"><b className="text-ink-2">{b}</b> {d}</p>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 7 · Persona carousel */}
      <section className="py-16">
        <Carousel cardClass="w-[88%] md:w-[48%]">{PERSONAS.map(p => <QuoteCard key={p.who} {...p} />)}</Carousel>
      </section>

      {/* 8 · Foundations (replaces awards) */}
      <section className="section bg-paper">
        <div className="wrap">
          <SectionHead title="A platform built on trustworthy foundations" lead="No badges we haven’t earned — just the engineering choices we make so your plans and data stay reliable." />
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[[ShieldCheck, 'Row-level security', 'Every record is locked to its owner in the database itself.'], [Lock, 'Private file storage', 'Uploaded plans live in a private per-user bucket.'], [Cpu, 'Deterministic engine', 'Dates, costs and probabilities come from code, not an LLM.'], [FileCheck2, 'Validated AI output', 'Model responses are schema-checked before they’re stored.']].map(([I, t, d], i) => { const Icon = I as typeof ShieldCheck; return (
              <Reveal key={t as string} delay={i * 70} className="card p-7 text-center"><span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-brand-soft text-brand"><Icon size={26} /></span><h3 className="mt-5 text-lg">{t as string}</h3><p className="mt-2 text-[15px] leading-7">{d as string}</p></Reveal>); })}
          </div>
        </div>
      </section>

      {/* 9 · Stories */}
      <section className="section bg-paper pt-0">
        <div className="wrap"><SectionHead eyebrow="Planning and prediction results with TimelineTuner" title="Scenario walk-throughs" /></div>
        <div className="mt-12">
          <Carousel cardClass="w-[92%] md:w-[78%]" pill>
            {STORIES.map((s, i) => (
              <div key={s.slug} className="grid overflow-hidden rounded-xl bg-gradient-to-b from-brand-mid to-brand-dark p-4 text-white shadow-card md:grid-cols-2">
                <div className="flex flex-col justify-between p-5 md:p-8"><div className="text-sm font-semibold">{s.tag}</div><p className="my-8 text-xl font-bold leading-8">“{s.quote}”</p><div className="text-xs"><b>{s.who}</b><br />{s.role}</div></div>
                <div className="grid min-h-[260px] place-items-center rounded-lg bg-[linear-gradient(160deg,#112237,#26407a)] p-6 text-center text-3xl font-bold md:text-4xl">{['Website build', 'Campaign launch', 'Platform migration'][i]}</div>
              </div>
            ))}
          </Carousel>
        </div>
        <div className="wrap mt-8 text-center"><p className="mx-auto max-w-2xl">Explore the scenario library to see how different kinds of agency projects use TimelineTuner to find a more efficient path.</p><Link href="/case-studies" className="btn btn-solid mt-8 !px-8">Read all scenarios</Link></div>
      </section>

      {/* 10 · Metrics */}
      <section className="section bg-paper pt-0">
        <div className="wrap">
          <SectionHead title="Precision where it counts" lead="The numbers behind every analysis come from transparent, repeatable calculations." />
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {[['3,000', 'Monte Carlo runs per forecast', 'with a fixed seed so results are reproducible'], ['5', 'schedule-quality checks', 'each with a visible threshold and offending tasks'], ['P50 · P80 · P90', 'confidence dates', 'plus probability of meeting your deadline']].map(([n, t, d]) => (
              <Reveal key={t} className="card p-8 text-center"><div className="text-4xl font-bold text-brand">{n}</div><div className="mt-3 text-lg font-bold text-ink-2">{t}</div><p className="mt-2 text-[15px]">{d}</p></Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 11 · Stakeholders */}
      <section className="section">
        <div className="wrap">
          <SectionHead eyebrow="Timeline planning software" title="Built for owners, delivery leads and consultants" />
          <div className="mt-12 grid gap-4 lg:grid-cols-[2fr_1fr_1fr]">
            {[['For Agency Owners', 'Drive projects faster with improved transparency, protected margin and reduced risk.', '/solutions/for-agency-owners'], ['For Delivery Leads', 'Win more work and keep projects on track by tuning plans, resources and recovery strategies.', '/solutions/for-delivery-leads'], ['For Consultants', 'Empower clients with scenario-based insight that minimises risk and maximises outcomes.', '/solutions/for-consultants']].map(([t, d, h], i) => (
              <Reveal key={t} delay={i * 80} className="relative min-h-[414px] overflow-hidden rounded-2xl bg-ink-2 p-10 text-white shadow-card"><div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-brand/80 to-transparent" />
                <div className="relative"><h3 className="text-2xl font-bold !text-white">{t}</h3><p className="mt-4 max-w-sm leading-7 text-white/90">{d}</p><Link href={h} className="btn btn-outline-light mt-8">Learn more <ArrowRight size={16} /></Link></div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 12 · FAQ */}
      <section className="section bg-paper"><div className="wrap"><FaqGroups groups={HOME_FAQ} /></div></section>

      {/* 13 · CTA */}
      <CtaBand title="Find out how to bring TimelineTuner to your existing or next project" />
    </>
  );
}
