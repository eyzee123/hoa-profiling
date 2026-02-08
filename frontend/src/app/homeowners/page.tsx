'use client';

import React, { useState, useEffect } from 'react';
import { useProtectedRoute } from '@/hooks/useAuth';
import { Navigation } from '@/components/ui/Navigation';
import { Sidebar } from '@/components/ui/Sidebar';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Table } from '@/components/tables/Table';
import { HomeownerForm } from '@/components/forms/HomeownerForm';
import apiClient from '@/lib/apiClient';

export default function HomeownersPage() {
  useProtectedRoute();
  const [homeowners, setHomeowners] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    fetchHomeowners();
  }, []);

  const fetchHomeowners = async () => {
    setLoading(true);
    try {
      const response = await apiClient.get('/homeowners');
      setHomeowners(response.data.data || []);
    } catch (error) {
      console.error('Failed to fetch homeowners:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFormSuccess = (data: any) => {
    setShowForm(false);
    fetchHomeowners();
  };

  const columns = [
    {
      header: 'Full Name',
      accessor: 'fullName' as const,
    },
    {
      header: 'Phone',
      accessor: 'phoneNumber' as const,
    },
    {
      header: 'Residency',
      accessor: 'residencyType' as const,
    },
    {
      header: 'Status',
      accessor: 'isActive' as const,
      render: (val: boolean) => (val ? '✅ Active' : '❌ Inactive'),
    },
  ];

  return (
    <div className="flex flex-col min-h-screen">
      <Navigation />
      <div className="flex flex-1">
        <Sidebar />
        <main className="flex-1 p-8 bg-gray-50">
          <div className="max-w-7xl">
            <div className="flex justify-between items-center mb-8">
              <h1 className="text-3xl font-bold">Homeowners</h1>
              <Button onClick={() => setShowForm(!showForm)}>
                {showForm ? 'Cancel' : '+ New Homeowner'}
              </Button>
            </div>

            {showForm && (
              <Card className="mb-8" title="Add New Homeowner">
                <HomeownerForm
                  onSuccess={handleFormSuccess}
                  onCancel={() => setShowForm(false)}
                />
              </Card>
            )}

            <Card title="Homeowner Directory" className="mb-8">
              <div className="mb-4 flex gap-2">
                <input
                  type="text"
                  placeholder="Search by name or phone..."
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg"
                />
                <Button variant="secondary">Search</Button>
              </div>
              <Table<any> data={homeowners} columns={columns} loading={loading} />
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
}
