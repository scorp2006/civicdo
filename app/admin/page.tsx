'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { collection, query, orderBy, onSnapshot, where } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import { Complaint } from '@/lib/utils/types';
import { CategoryBadge } from '@/components/complaints/CategoryBadge';
import { StatusBadge } from '@/components/complaints/StatusBadge';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { PRIORITY_COLORS } from '@/lib/utils/constants';
import { timeAgo } from '@/lib/utils/helpers';
import { FileText, Clock, CheckCircle, XCircle, AlertCircle } from 'lucide-react';

const ComplaintMap = dynamic(
  () => import('@/components/map/ComplaintMap').then((mod) => mod.ComplaintMap),
  { ssr: false }
);

export default function AdminDashboardPage() {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [filter, setFilter] = useState<'all' | 'pending' | 'resolved'>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let q;

    if (filter === 'pending') {
      q = query(
        collection(db, 'complaints'),
        where('status', 'in', ['submitted', 'under_review', 'in_progress']),
        orderBy('createdAt', 'desc')
      );
    } else if (filter === 'resolved') {
      q = query(
        collection(db, 'complaints'),
        where('status', '==', 'resolved'),
        orderBy('createdAt', 'desc')
      );
    } else {
      q = query(collection(db, 'complaints'), orderBy('createdAt', 'desc'));
    }

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Complaint[];
      setComplaints(data);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [filter]);

  const stats = {
    total: complaints.length,
    pending: complaints.filter((c) => c.status === 'submitted').length,
    inProgress: complaints.filter((c) => c.status === 'in_progress').length,
    resolved: complaints.filter((c) => c.status === 'resolved').length,
    rejected: complaints.filter((c) => c.status === 'rejected').length,
  };

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900 mb-1">Admin Dashboard</h1>
          <p className="text-sm text-slate-600">Manage and review citizen complaints</p>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-brand-50">
                <FileText className="w-5 h-5 text-brand-500" />
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500 uppercase">Total</p>
                <p className="text-2xl font-bold text-slate-900">{stats.total}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-amber-50">
                <Clock className="w-5 h-5 text-amber-500" />
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500 uppercase">Pending</p>
                <p className="text-2xl font-bold text-slate-900">{stats.pending}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-blue-50">
                <AlertCircle className="w-5 h-5 text-blue-500" />
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500 uppercase">In Progress</p>
                <p className="text-2xl font-bold text-slate-900">{stats.inProgress}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-green-50">
                <CheckCircle className="w-5 h-5 text-green-500" />
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500 uppercase">Resolved</p>
                <p className="text-2xl font-bold text-slate-900">{stats.resolved}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-red-50">
                <XCircle className="w-5 h-5 text-red-500" />
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500 uppercase">Rejected</p>
                <p className="text-2xl font-bold text-slate-900">{stats.rejected}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Map */}
        <div className="mb-6">
          <ComplaintMap className="h-[400px]" />
        </div>

        {/* Complaint Queue */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-slate-900">Complaint Queue</h2>

            {/* Filter Buttons */}
            <div className="flex gap-2">
              <button
                onClick={() => setFilter('all')}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                  filter === 'all'
                    ? 'bg-brand-500 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                All
              </button>
              <button
                onClick={() => setFilter('pending')}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                  filter === 'pending'
                    ? 'bg-brand-500 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                Pending
              </button>
              <button
                onClick={() => setFilter('resolved')}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                  filter === 'resolved'
                    ? 'bg-brand-500 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                Resolved
              </button>
            </div>
          </div>

          {loading ? (
            <div className="flex justify-center py-12">
              <LoadingSpinner />
            </div>
          ) : (
            <div className="space-y-2">
              {complaints.map((complaint) => (
                <Link
                  key={complaint.id}
                  href={`/admin/complaint/${complaint.id}`}
                  className="block p-4 rounded-lg hover:bg-slate-50 transition-colors border border-slate-100"
                >
                  <div className="flex items-start gap-4">
                    {/* Thumbnail */}
                    <img
                      src={complaint.imageURL}
                      alt={complaint.title}
                      className="w-20 h-20 rounded-lg object-cover flex-shrink-0"
                    />

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <CategoryBadge category={complaint.category} small />
                        <StatusBadge status={complaint.status} small />
                        <span className={`text-xs font-medium ${PRIORITY_COLORS[complaint.priority]}`}>
                          {complaint.priority.toUpperCase()}
                        </span>
                      </div>
                      <h3 className="text-sm font-semibold text-slate-900 mb-1 truncate">
                        {complaint.title}
                      </h3>
                      <p className="text-xs text-slate-500">
                        {complaint.location.area} • {timeAgo(complaint.createdAt)}
                      </p>
                    </div>

                    {/* Upvotes */}
                    <div className="text-right flex-shrink-0">
                      <p className="text-sm font-semibold text-slate-900">↑ {complaint.upvotes}</p>
                      <p className="text-xs text-slate-500">upvotes</p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
