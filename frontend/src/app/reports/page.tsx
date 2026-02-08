'use client';

import React from 'react';
import { useProtectedRoute } from '@/hooks/useAuth';
import { Navigation } from '@/components/ui/Navigation';
import { Sidebar } from '@/components/ui/Sidebar';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

export default function ReportsPage() {
  useProtectedRoute();

  const reports = [
    {
      id: 1,
      title: 'Homeowner Master List',
      description: 'Complete list of all registered homeowners with contact information',
      icon: '📄',
    },
    {
      id: 2,
      title: 'Occupancy Report',
      description: 'Detailed analysis of occupied, vacant, and under-construction properties',
      icon: '🏠',
    },
    {
      id: 3,
      title: 'Payment Compliance Report',
      description: 'HOA dues payment status and delinquency report',
      icon: '💰',
    },
    {
      id: 4,
      title: 'Barangay Submission Report',
      description: 'LGU-compliant population and household statistics',
      icon: '🗂️',
    },
    {
      id: 5,
      title: 'Violations Report',
      description: 'Summary of reported violations and their resolution status',
      icon: '⚠️',
    },
    {
      id: 6,
      title: 'Disaster Preparedness List',
      description: 'Vulnerable populations (elderly, PWD, high-risk households)',
      icon: '🆘',
    },
  ];

  return (
    <div className="flex flex-col min-h-screen">
      <Navigation />
      <div className="flex flex-1">
        <Sidebar />
        <main className="flex-1 p-8 bg-gray-50">
          <div className="max-w-7xl">
            <h1 className="text-3xl font-bold mb-8">Reports</h1>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {reports.map((report) => (
                <Card key={report.id} className="hover:shadow-lg transition-shadow">
                  <div className="text-4xl mb-4">{report.icon}</div>
                  <h3 className="text-lg font-bold mb-2">{report.title}</h3>
                  <p className="text-gray-600 text-sm mb-4">{report.description}</p>
                  <div className="flex gap-2">
                    <Button size="sm" variant="primary">View</Button>
                    <Button size="sm" variant="outline">Export PDF</Button>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
