'use client';

import React from 'react';
import { usePublicRoute } from '@/hooks/useAuth';
import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import RegisterForm from '@/components/forms/RegisterForm';

export default function RegisterPage() {
  usePublicRoute();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 to-blue-800 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        <Card className="shadow-xl">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-blue-600 mb-2">🏘️</h1>
            <h2 className="text-2xl font-bold">Create Account</h2>
            <p className="text-gray-600 mt-2">Join HOA Profiling System</p>
          </div>

          <RegisterForm />

          <div className="mt-6 text-center border-t pt-4">
            <p className="text-gray-600 text-sm">
              Already have an account?{' '}
              <Link href="/login" className="text-blue-600 hover:underline font-semibold">
                Sign in
              </Link>
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
}
