'use client';

import Link from 'next/link';
import dynamic from 'next/dynamic';
import { Camera, MapPin, CheckCircle } from 'lucide-react';

const PublicMap = dynamic(
  () => import('@/components/map/PublicMap').then((mod) => mod.PublicMap),
  { ssr: false, loading: () => <div className="h-[400px] bg-slate-100 rounded-xl animate-pulse" /> }
);

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-50 to-brand-50">
      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
        <div className="text-center max-w-4xl mx-auto">
          <h1 className="text-4xl md:text-6xl font-bold text-slate-900 mb-6 leading-tight">
            See Something?
            <br />
            <span className="text-brand-600">Say Something.</span>
          </h1>
          <p className="text-xl md:text-2xl text-slate-600 mb-4">
            Report civic issues in 60 seconds.
          </p>
          <p className="text-lg text-slate-500 mb-8">
            Track real change in your neighbourhood.
          </p>

          <Link
            href="/login"
            className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-brand-500 hover:bg-brand-600 active:bg-brand-700 text-white font-semibold rounded-xl transition-colors shadow-sm text-lg"
          >
            Get Started with Google →
          </Link>
        </div>

        {/* Feature Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-16 max-w-5xl mx-auto">
          <div className="bg-white rounded-2xl p-8 shadow-card text-center">
            <div className="w-16 h-16 bg-brand-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <Camera className="w-8 h-8 text-brand-600" />
            </div>
            <h3 className="text-lg font-semibold text-slate-900 mb-2">Snap a Photo</h3>
            <p className="text-slate-600">
              Take a quick photo of the issue with your phone
            </p>
          </div>

          <div className="bg-white rounded-2xl p-8 shadow-card text-center">
            <div className="w-16 h-16 bg-brand-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <MapPin className="w-8 h-8 text-brand-600" />
            </div>
            <h3 className="text-lg font-semibold text-slate-900 mb-2">Auto Location</h3>
            <p className="text-slate-600">
              We automatically capture the exact location
            </p>
          </div>

          <div className="bg-white rounded-2xl p-8 shadow-card text-center">
            <div className="w-16 h-16 bg-brand-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-8 h-8 text-brand-600" />
            </div>
            <h3 className="text-lg font-semibold text-slate-900 mb-2">Track Progress</h3>
            <p className="text-slate-600">
              See when your report gets reviewed and resolved
            </p>
          </div>
        </div>

        {/* CTA Section */}
        <div className="mt-16 text-center">
          <p className="text-sm text-slate-500 mb-4">
            Join hundreds of active citizens making a difference
          </p>
          <Link
            href="/login"
            className="text-brand-600 hover:text-brand-700 font-semibold"
          >
            Start Reporting Issues →
          </Link>
        </div>
      </div>
    </main>
  );
}
