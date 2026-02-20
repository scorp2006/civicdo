'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { GoogleSignInButton } from '@/components/auth/GoogleSignInButton';
import { useAuth } from '@/lib/hooks/useAuth';

export default function LoginPage() {
  const { user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (user) {
      router.push('/dashboard');
    }
  }, [user, router]);

  return (
    <main className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
      <div className="bg-white rounded-2xl shadow-lg p-8 max-w-md w-full">
        {/* Logo */}
        <div className="flex justify-center mb-6">
          <div className="w-16 h-16 bg-brand-500 rounded-xl flex items-center justify-center">
            <span className="text-white font-bold text-3xl">C</span>
          </div>
        </div>

        {/* Content */}
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-slate-900 mb-2">
            Welcome to CivicPulse
          </h1>
          <p className="text-slate-600 mb-1">Report issues.</p>
          <p className="text-slate-600 mb-1">Earn impact.</p>
          <p className="text-slate-600">Improve your city.</p>
        </div>

        {/* Sign In Button */}
        <GoogleSignInButton />

        {/* Terms */}
        <p className="mt-6 text-xs text-slate-500 text-center">
          By signing in you agree to our Terms of Service and Privacy Policy
        </p>
      </div>
    </main>
  );
}
