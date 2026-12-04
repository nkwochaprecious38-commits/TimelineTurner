import Link from 'next/link';
import { Suspense } from 'react';
import AuthShell from '@/components/AuthShell';
import AuthForm from '@/components/AuthForm';
export const metadata = { title: 'Reset password' };
export default function Forgot() {
  return <AuthShell title="Reset your password" sub="We’ll email you a link to choose a new one." foot={<Link href="/login" className="font-bold text-brand">Back to log in</Link>}><Suspense><AuthForm mode="forgot" /></Suspense></AuthShell>;
}
