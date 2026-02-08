'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { homeownerSchema, HomeownerFormData } from '@/lib/validationSchemas';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import apiClient from '@/lib/apiClient';

interface HomeownerFormProps {
  onSuccess?: (data: any) => void;
  onCancel?: () => void;
}

export const HomeownerForm: React.FC<HomeownerFormProps> = ({
  onSuccess,
  onCancel,
}) => {
  const [serverError, setServerError] = useState('');
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<HomeownerFormData>({
    resolver: zodResolver(homeownerSchema),
  });

  const onSubmit = async (data: HomeownerFormData) => {
    try {
      setServerError('');
      const response = await apiClient.post('/homeowners', data);
      onSuccess?.(response.data.data);
    } catch (error: any) {
      setServerError(error.response?.data?.message || 'Failed to create homeowner');
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 max-w-2xl">
      {serverError && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          {serverError}
        </div>
      )}

      <div className="grid grid-cols-2 gap-4">
        <Input
          label="First Name *"
          placeholder="Juan"
          {...register('firstName')}
          error={errors.firstName?.message}
        />
        <Input
          label="Last Name *"
          placeholder="Dela Cruz"
          {...register('lastName')}
          error={errors.lastName?.message}
        />
      </div>

      <Input
        label="Middle Name"
        placeholder="Maria"
        {...register('middleName')}
      />

      <Input
        label="Phone Number (PH Format) *"
        placeholder="09123456789"
        {...register('phoneNumber')}
        error={errors.phoneNumber?.message}
      />

      <Input
        label="Email Address"
        type="email"
        placeholder="juan@email.com"
        {...register('email')}
      />

      <div className="grid grid-cols-2 gap-4">
        <Input
          label="ID Type"
          placeholder="TIN, SSS, Driver's License, etc."
          {...register('idType')}
        />
        <Input
          label="ID Number"
          placeholder="123-456-789"
          {...register('idNumber')}
        />
      </div>

      <Select
        label="Residency Type *"
        options={[
          { label: 'Owner', value: 'OWNER' },
          { label: 'Tenant', value: 'TENANT' },
          { label: 'Caretaker', value: 'CARETAKER' },
        ]}
        {...register('residencyType')}
        error={errors.residencyType?.message}
      />

      <div className="flex gap-2 justify-end pt-4">
        <Button variant="secondary" type="button" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" loading={isSubmitting}>
          Save Homeowner
        </Button>
      </div>
    </form>
  );
};
