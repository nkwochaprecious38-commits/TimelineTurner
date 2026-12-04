import { Suspense } from 'react';
import AuthShell from '@/components/AuthShell';
import AuthForm from '@/components/AuthForm';
export const metadata = { title: 'Choose a new password' };
export default function Reset() {
  return <AuthShell title="Choose a new password"><Suspense><AuthForm mode="reset" /></Suspense></AuthShell>;
}
