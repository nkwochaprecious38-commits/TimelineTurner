import PageHero from '@/components/PageHero';
export const metadata = { title: 'Privacy Policy' };
export default function Privacy() {
  return (<>
    <PageHero eyebrow="Legal" title="Privacy Policy" cta={null} />
    <section className="pb-24"><div className="wrap max-w-3xl space-y-5 text-[16px] leading-8">
      <p className="rounded-lg bg-brand-soft p-4 text-sm"><b>Template notice:</b> this policy is a starting draft. Have it reviewed by a qualified professional and complete the company details before launch.</p>
      <h2 className="h3">What we collect</h2><p>Account details (name, email), the projects, tasks and files you add, usage events (credits consumed) and messages you send through our forms.</p>
      <h2 className="h3">How we use it</h2><p>To run the service, calculate analyses, enforce plan limits, provide support and improve the product. Selected computed project facts may be sent to an AI provider to produce briefings you request.</p>
      <h2 className="h3">Storage and security</h2><p>Data is stored with Supabase using row-level security. See Trust and Security for details.</p>
      <h2 className="h3">Your choices</h2><p>You can edit your profile, delete projects and request account deletion by contacting us.</p>
    </div></section>
  </>);
}
