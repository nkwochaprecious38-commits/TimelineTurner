import Link from 'next/link';
import { Suspense } from 'react';
import AuthShell from '@/components/AuthShell';
import AuthForm from '@/components/AuthForm';
export const metadata = { title: 'Log in' };
export default function Login() {
  return <AuthShell title="Welcome back" sub="Log in to your TimelineTuner workspace." foot={<>New here? <Link href="/signup" className="font-bold text-brand">Create an account</Link></>}><Suspense><AuthForm mode="login" /></Suspense></AuthShell>;
}
