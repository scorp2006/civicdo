'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { useAuth } from '@/lib/hooks/useAuth';
import { StatsCards } from '@/components/dashboard/StatsCards';
import { XPProgressBar } from '@/components/dashboard/XPProgressBar';
import { RecentActivity } from '@/components/dashboard/RecentActivity';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { Plus } from 'lucide-react';
import Link from 'next/link';
import { collection, query, orderBy, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';

// Dynamic import for map to avoid SSR issues with Leaflet
const ComplaintMap = dynamic(
  () => import('@/components/map/ComplaintMap').then((mod) => mod.ComplaintMap),
  { ssr: false, loading: () => <div className="h-[500px] bg-slate-100 rounded-xl animate-pulse" /> }
);

export default function DashboardPage() {
  const { userData } = useAuth();
  const [userRank, setUserRank] = useState(0);

  useEffect(() => {
    // Calculate user rank
    const fetchRank = async () => {
      if (!userData) return;

      const q = query(collection(db, 'users'), orderBy('xp', 'desc'));
      const snapshot = await getDocs(q);

      const rank = snapshot.docs.findIndex((doc) => doc.id === userData.uid) + 1;
      setUserRank(rank || 999);
    };

    fetchRank();
  }, [userData]);

  if (!userData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900">
            {greeting()}, {userData.displayName?.split(' ')[0]} 👋
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {userData.levelTitle} • Level {userData.level} • {userData.xp} XP
          </p>
        </div>

        {/* Stats Cards */}
        <StatsCards userData={userData} rank={userRank} />

        {/* XP Progress Bar */}
        <div className="mt-6">
          <XPProgressBar xp={userData.xp} level={userData.level} levelTitle={userData.levelTitle} />
        </div>

        {/* Map and Activity Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
          {/* Map - 2/3 width on desktop */}
          <div className="lg:col-span-2">
            <ComplaintMap />
          </div>

          {/* Recent Activity - 1/3 width on desktop */}
          <div className="lg:col-span-1">
            <RecentActivity userId={userData.uid} />
          </div>
        </div>

        {/* Mobile FAB */}
        <Link
          href="/dashboard/submit"
          className="fixed bottom-6 right-6 lg:hidden w-14 h-14 bg-brand-500 hover:bg-brand-600 text-white rounded-full shadow-lg flex items-center justify-center z-50 transition-colors"
        >
          <Plus className="w-6 h-6" />
        </Link>

        {/* Desktop Submit Button */}
        <div className="hidden lg:flex justify-center mt-8">
          <Link
            href="/dashboard/submit"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-brand-500 hover:bg-brand-600 text-white font-semibold rounded-xl transition-colors shadow-sm"
          >
            <Plus className="w-5 h-5" />
            Submit New Report
          </Link>
        </div>
      </div>
    </main>
  );
}
