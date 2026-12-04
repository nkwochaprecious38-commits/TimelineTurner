import PageHero from '@/components/PageHero';
import { CtaBand } from '@/components/Blocks';
export const metadata = { title: 'Careers' };
export default function Careers() {
  return (<>
    <PageHero eyebrow="Careers" title="Help agencies keep their promises" lead="We’re a small team and have no open roles listed right now. If you build scheduling, simulation or product-analytics software and want to talk, we’d like to hear from you." cta="Send us a note" href="/contact" />
    <section className="section"><div className="wrap max-w-3xl"><div className="card p-10 text-center"><h3 className="h3">No open positions</h3><p className="mt-3 leading-7">This page will list roles as they open.</p></div></div></section>
    <CtaBand />
  </>);
}
