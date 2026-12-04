import PageHero from '@/components/PageHero';
import { CtaBand, FaqGroups } from '@/components/Blocks';
import { HOME_FAQ } from '@/lib/content';
export const metadata = { title: 'FAQs' };
const BILLING = { group: 'Plans and billing', items: [
  { q: 'How do payments work?', a: 'Paid plans are bought through hosted Selar checkout links. A plan is activated only after payment is verified — a redirect alone never unlocks anything.' },
  { q: 'What counts as a credit?', a: 'Analyze and Forecast use 1 credit, Tune uses 2, and an AI briefing adds 1. Credits reset monthly. Failed AI steps are not charged.' },
  { q: 'Can I cancel?', a: 'Plans are monthly. Contact us to cancel or change plan.' } ] };
export default function Faqs() {
  return (<>
    <PageHero eyebrow="FAQs" title="Frequently asked questions" cta={null} />
    <section className="section"><div className="wrap"><FaqGroups groups={[...HOME_FAQ, BILLING]} /></div></section>
    <CtaBand />
  </>);
}
