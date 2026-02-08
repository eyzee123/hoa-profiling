'use client';

import React from 'react';
import { useProtectedRoute } from '@/hooks/useAuth';
import { useAuthStore } from '@/store/authStore';
import { Navigation } from '@/components/ui/Navigation';
import { Sidebar } from '@/components/ui/Sidebar';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

export default function SettingsPage() {
  useProtectedRoute();
  const { user } = useAuthStore();

  return (
    <div className="flex flex-col min-h-screen">
      <Navigation />
      <div className="flex flex-1">
        <Sidebar />
        <main className="flex-1 p-8 bg-gray-50">
          <div className="max-w-4xl">
            <h1 className="text-3xl font-bold mb-8">Settings</h1>

            <div className="space-y-6">
              {/* Subdivision Branding */}
              <Card title="Subdivision Branding" subtitle="Customize your HOA's appearance">
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Primary Color
                      </label>
                      <input 
                        type="color" 
                        defaultValue="#3B82F6"
                        className="w-full h-12 border rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Accent Color
                      </label>
                      <input 
                        type="color" 
                        defaultValue="#10B981"
                        className="w-full h-12 border rounded-lg"
                      />
                    </div>
                  </div>
                  <button className="bg-gray-200 px-6 py-2 rounded text-sm font-medium hover:bg-gray-300">
                    Upload Logo
                  </button>
                </div>
              </Card>

              {/* User Profile */}
              <Card title="Your Profile" subtitle="Manage your account information">
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <Input label="First Name" value={user?.firstName} disabled />
                    <Input label="Last Name" value={user?.lastName} disabled />
                  </div>
                  <Input label="Email" value={user?.email} type="email" disabled />
                  <Input label="Role" value={user?.role.replace('_', ' ')} disabled />
                  <Button>Edit Profile</Button>
                </div>
              </Card>

              {/* System Settings */}
              <Card title="System Settings" subtitle="General application preferences">
                <div className="space-y-4">
                  <div className="flex items-center justify-between pb-4 border-b">
                    <div>
                      <p className="font-medium">Email Notifications</p>
                      <p className="text-sm text-gray-600">Receive notifications for important events</p>
                    </div>
                    <input type="checkbox" defaultChecked className="w-5 h-5" />
                  </div>
                  <div className="flex items-center justify-between pb-4 border-b">
                    <div>
                      <p className="font-medium">Audit Logging</p>
                      <p className="text-sm text-gray-600">Track all user actions for compliance</p>
                    </div>
                    <input type="checkbox" defaultChecked className="w-5 h-5" />
                  </div>
                  <Button>Save Settings</Button>
                </div>
              </Card>

              {/* Danger Zone */}
              <Card title="Danger Zone" className="border-2 border-red-200 bg-red-50">
                <p className="text-sm text-gray-700 mb-4">
                  These actions cannot be undone. Please be careful.
                </p>
                <Button variant="danger">Reset All Data</Button>
              </Card>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
