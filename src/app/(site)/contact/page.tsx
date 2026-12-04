import PageHero from '@/components/PageHero';
import LeadForm from '@/components/LeadForm';
export const metadata = { title: 'Contact' };
export default function Contact() {
  return (<>
    <PageHero eyebrow="Contact us" title="Talk to the TimelineTuner team" lead="Questions about plans, imports or the roadmap? Send a note and we’ll reply by email." cta={null} />
    <section className="pb-24"><div className="wrap max-w-2xl"><div className="card p-8 md:p-10"><LeadForm kind="contact" button="Send message" /></div></div></section>
  </>);
}
