'use client';

import React, { useState, useEffect } from 'react';
import { useProtectedRoute } from '@/hooks/useAuth';
import { Navigation } from '@/components/ui/Navigation';
import { Sidebar } from '@/components/ui/Sidebar';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Table } from '@/components/tables/Table';
import apiClient from '@/lib/apiClient';

export default function PropertiesPage() {
  useProtectedRoute();
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    fetchProperties();
    fetchStats();
  }, []);

  const fetchProperties = async () => {
    setLoading(true);
    try {
      const response = await apiClient.get('/properties');
      setProperties(response.data.data || []);
    } catch (error) {
      console.error('Failed to fetch properties:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await apiClient.get('/properties/stats/overview');
      setStats(response.data.data);
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    }
  };

  const columns = [
    {
      header: 'Block',
      accessor: 'blockNumber' as const,
    },
    {
      header: 'Lot',
      accessor: 'lotNumber' as const,
    },
    {
      header: 'Street',
      accessor: 'streetName' as const,
    },
    {
      header: 'Status',
      accessor: 'houseStatus' as const,
    },
    {
      header: 'Ownership',
      accessor: 'ownershipStatus' as const,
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
              <h1 className="text-3xl font-bold">Properties</h1>
              <Button>+ New Property</Button>
            </div>

            {stats && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                <Card title="Total Lots" className="text-center">
                  <p className="text-2xl font-bold text-blue-600">{stats.total}</p>
                </Card>
                <Card title="Occupied" className="text-center">
                  <p className="text-2xl font-bold text-green-600">{stats.occupied}</p>
                  <p className="text-sm text-gray-600">{stats.occupancyRate}%</p>
                </Card>
                <Card title="Vacant" className="text-center">
                  <p className="text-2xl font-bold text-orange-600">{stats.vacant}</p>
                </Card>
                <Card title="Under Construction" className="text-center">
                  <p className="text-2xl font-bold text-purple-600">{stats.underConstruction}</p>
                </Card>
              </div>
            )}

            <Card title="Property List">
              <Table<any> data={properties} columns={columns} loading={loading} />
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
}
