'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { useProtectedRoute } from '@/hooks/useAuth';
import { Navigation } from '@/components/ui/Navigation';
import { Sidebar } from '@/components/ui/Sidebar';
import { Card } from '@/components/ui/Card';

export default function DashboardPage() {
  useProtectedRoute();
  const router = useRouter();

  return (
    <div className="flex flex-col min-h-screen">
      <Navigation />
      <div className="flex flex-1">
        <Sidebar />
        <main className="flex-1 p-8 bg-gray-50">
          <div className="max-w-6xl">
            <h1 className="text-3xl font-bold mb-8">Dashboard</h1>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <Card title="Total Households" className="text-center">
                <p className="text-3xl font-bold text-blue-600">156</p>
                <p className="text-sm text-gray-600 mt-2">Active members</p>
              </Card>

              <Card title="Occupied Lots" className="text-center">
                <p className="text-3xl font-bold text-green-600">142</p>
                <p className="text-sm text-gray-600 mt-2">90.8%</p>
              </Card>

              <Card title="Payment Compliance" className="text-center">
                <p className="text-3xl font-bold text-orange-600">87%</p>
                <p className="text-sm text-gray-600 mt-2">On-time payments</p>
              </Card>

              <Card title="Pending Issues" className="text-center">
                <p className="text-3xl font-bold text-red-600">12</p>
                <p className="text-sm text-gray-600 mt-2">Violations</p>
              </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <Card title="Recent Activity" className="lg:col-span-2">
                <div className="space-y-3">
                  <div className="border-l-4 border-blue-500 pl-3">
                    <p className="font-semibold text-sm">New homeowner registered</p>
                    <p className="text-xs text-gray-500">2 hours ago</p>
                  </div>
                  <div className="border-l-4 border-green-500 pl-3">
                    <p className="font-semibold text-sm">Payment received</p>
                    <p className="text-xs text-gray-500">4 hours ago</p>
                  </div>
                  <div className="border-l-4 border-orange-500 pl-3">
                    <p className="font-semibold text-sm">Violation reported</p>
                    <p className="text-xs text-gray-500">1 day ago</p>
                  </div>
                </div>
              </Card>

              <Card title="Quick Actions">
                <div className="space-y-2">
                  <button
                    onClick={() => router.push('/homeowners')}
                    className="w-full px-4 py-2 bg-blue-50 text-blue-600 rounded hover:bg-blue-100"
                  >
                    View Homeowners
                  </button>
                  <button
                    onClick={() => router.push('/properties')}
                    className="w-full px-4 py-2 bg-green-50 text-green-600 rounded hover:bg-green-100"
                  >
                    View Properties
                  </button>
                  <button
                    onClick={() => router.push('/reports')}
                    className="w-full px-4 py-2 bg-orange-50 text-orange-600 rounded hover:bg-orange-100"
                  >
                    Generate Reports
                  </button>
                </div>
              </Card>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
