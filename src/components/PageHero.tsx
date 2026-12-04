import Link from 'next/link';
export default function PageHero({ eyebrow, title, lead, cta = 'Get a Demo', href = '/demo', dark = false, children }: { eyebrow?: string; title: React.ReactNode; lead?: React.ReactNode; cta?: string | null; href?: string; dark?: boolean; children?: React.ReactNode }) {
  return (
    <section className={`${dark ? 'hero-dark text-white' : 'bg-gradient-to-b from-[#c9d4ec] via-[#eef1f9] to-white'} px-0 pb-16 pt-40 text-center md:pt-48`}>
      <div className="wrap">
        {eyebrow && <div className={`${dark ? 'eyebrow' : 'eyebrow-dark'} mb-5`}>{eyebrow}</div>}
        <h1 className={`h1 mx-auto max-w-4xl ${dark ? '!text-white' : ''}`}>{title}</h1>
        {lead && <p className={`mx-auto mt-7 max-w-2xl text-[17px] leading-8 ${dark ? 'text-white/90' : 'text-ink'}`}>{lead}</p>}
        {cta && <Link href={href} className="btn btn-primary mt-9 !px-8 !py-4">{cta}</Link>}
        {children}
      </div>
    </section>
  );
}
