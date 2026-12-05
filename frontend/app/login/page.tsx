import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { LoginForm } from '../../components/LoginForm';

export default function LoginPage() {
  return (
    <main className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6">
      <div className="mb-6 text-center">
        <Link href="/" className="inline-block focus:outline-none">
          <Image
            src="/logo filo.png"
            alt="FILO Logo"
            width={140}
            height={48}
            priority
            className="mx-auto h-12 w-auto object-contain"
          />
        </Link>
      </div>
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <LoginForm />
      </div>
    </main>
  );
}
