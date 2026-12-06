import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Calendar, Database, DollarSign, Wifi, MessageSquare } from 'lucide-react';
import { Button, Input, Select, Modal } from '../ui';
import { wifiSchema, type WifiFormValues } from '../../utils/validation';
import { WIFI_PROVIDERS } from '../../types';
import { getMonthKey } from '../../utils/formatters';

interface WifiFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: WifiFormValues) => Promise<void>;
  editingUsage?: {
    id: string;
    date: string;
    data_used_gb: number;
    cost: number;
    provider: string;
    notes?: string;
  } | null;
  loading?: boolean;
}

export function WifiForm({
  isOpen,
  onClose,
  onSubmit,
  editingUsage,
  loading = false,
}: WifiFormProps) {
  const form = useForm<WifiFormValues>({
    resolver: zodResolver(wifiSchema),
    defaultValues: {
      date: getMonthKey() + '-01',
      data_used_gb: 0,
      cost: 0,
      provider: '',
      notes: '',
    },
    mode: 'onChange',
  });

  useEffect(() => {
    if (isOpen) {
      const defaultDate = getMonthKey() + '-01';
      const values = editingUsage
        ? {
            date: editingUsage.date,
            data_used_gb: editingUsage.data_used_gb,
            cost: editingUsage.cost,
            provider: editingUsage.provider,
            notes: editingUsage.notes || '',
          }
        : {
            date: defaultDate,
            data_used_gb: 0,
            cost: 0,
            provider: '',
            notes: '',
          };
      form.reset(values);
    }
  }, [isOpen, editingUsage, form]);

  const handleSubmit = async (data: WifiFormValues) => {
    try {
      await onSubmit(data);
      onClose();
    } catch (error) {
      console.error('Failed to submit WiFi usage:', error);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingUsage ? 'Edit WiFi Usage' : 'Add WiFi Usage'}
      size="md"
      closeOnEscape={true}
      closeOnOverlayClick={true}
    >
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
        <Input
          label="Date"
          type="date"
          error={form.formState.errors.date?.message}
          {...form.register('date')}
          max={getMonthKey() + '-31'}
          icon={<Calendar className="w-5 h-5 text-surface-400" aria-hidden="true" />}
        />

        <Input
          label="Data Used (GB)"
          type="number"
          step="0.1"
          min="0"
          max="10000"
          placeholder="0.0"
          error={form.formState.errors.data_used_gb?.message}
          {...form.register('data_used_gb', { valueAsNumber: true })}
          inputMode="decimal"
          icon={<Database className="w-5 h-5 text-surface-400" aria-hidden="true" />}
        />

        <Input
          label="Cost"
          type="number"
          step="0.01"
          min="0"
          max="10000"
          placeholder="0.00"
          error={form.formState.errors.cost?.message}
          {...form.register('cost', { valueAsNumber: true })}
          inputMode="decimal"
          icon={<DollarSign className="w-5 h-5 text-surface-400" aria-hidden="true" />}
        />

        <Select
          label="Provider"
          placeholder="Select provider"
          options={WIFI_PROVIDERS.map(p => ({ value: p, label: p }))}
          error={form.formState.errors.provider?.message}
          {...form.register('provider')}
          icon={<Wifi className="w-5 h-5 text-surface-400" aria-hidden="true" />}
        />

        <Input
          label="Notes (optional)"
          type="text"
          placeholder="Any additional notes..."
          error={form.formState.errors.notes?.message}
          {...form.register('notes')}
          icon={<MessageSquare className="w-5 h-5 text-surface-400" aria-hidden="true" />}
        />

        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="outline" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button type="submit" loading={loading}>
            {editingUsage ? 'Save Changes' : 'Add WiFi Usage'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}