import { redirect } from 'next/navigation';

export default function StudenteRootRedirectPage() {
  redirect('/studente/dashboard');
}
