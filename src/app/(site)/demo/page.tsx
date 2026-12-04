import PageHero from '@/components/PageHero';
import LeadForm from '@/components/LeadForm';
export const metadata = { title: 'Book a Demo' };
export default function Demo() {
  return (<>
    <PageHero eyebrow="Book a demo" title="See TimelineTuner on a real plan" lead="Tell us about your projects and we’ll follow up to walk through Analyze, Forecast and Tune together." cta={null} />
    <section className="pb-24"><div className="wrap max-w-2xl"><div className="card p-8 md:p-10"><LeadForm kind="demo" typeField button="Request a demo" /></div></div></section>
  </>);
}
