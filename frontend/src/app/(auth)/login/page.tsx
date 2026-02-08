'use client';

import React from 'react';
import { usePublicRoute } from '@/hooks/useAuth';
import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { LoginForm } from '@/components/forms/LoginForm';

export default function LoginPage() {
  usePublicRoute();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 to-blue-800 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <Card className="shadow-xl">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-blue-600 mb-2">🏘️</h1>
            <h2 className="text-2xl font-bold">HOA Profiling</h2>
            <p className="text-gray-600 mt-2">Philippine Subdivision Management</p>
          </div>

          <LoginForm />

          <div className="mt-6 text-center border-t pt-4">
            <p className="text-gray-600 text-sm">
              Don't have an account?{' '}
              <Link href="/register" className="text-blue-600 hover:underline font-semibold">
                Sign up
              </Link>
            </p>
          </div>
        </Card>

        <div className="mt-8 text-center text-white text-sm">
          <p>Demo Login Available</p>
          <p className="mt-2">Email: demo@hoa.ph | Password: demo123</p>
        </div>
      </div>
    </div>
  );
}
