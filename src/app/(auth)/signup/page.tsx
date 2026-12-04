import Link from 'next/link';
import { Suspense } from 'react';
import AuthShell from '@/components/AuthShell';
import AuthForm from '@/components/AuthForm';
export const metadata = { title: 'Create account' };
export default function Signup() {
  return <AuthShell title="Create your account" sub="Start on the free Trial — no card needed." foot={<>Already have an account? <Link href="/login" className="font-bold text-brand">Log in</Link></>}><Suspense><AuthForm mode="signup" /></Suspense></AuthShell>;
}
