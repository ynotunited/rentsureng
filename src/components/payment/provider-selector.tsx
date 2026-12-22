'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { PaymentProvider, PAYMENT_PROVIDER_CONFIGS, getAvailableProviders } from '@/lib/payments/unified-payment';
import { formatAmount } from '@/lib/payments/unified-payment';

interface ProviderSelectorProps {
  amount: number;
  currency: string;
  selectedProvider: PaymentProvider;
  onProviderChange: (provider: PaymentProvider) => void;
  className?: string;
}

export function PaymentProviderSelector({
  amount,
  currency,
  selectedProvider,
  onProviderChange,
  className,
}: ProviderSelectorProps) {
  const [providers, setProviders] = useState<typeof PAYMENT_PROVIDER_CONFIGS>([]);

  useEffect(() => {
    setProviders(getAvailableProviders(currency));
  }, [currency]);

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>Select Payment Method</CardTitle>
        <CardDescription>Choose how you'd like to pay</CardDescription>
      </CardHeader>
      <CardContent>
        <RadioGroup value={selectedProvider} onValueChange={onProviderChange} className="space-y-3">
          {providers.map((provider) => (
            <div key={provider.id} className="relative">
              <RadioGroupItem value={provider.id} className="sr-only" />
              <Label
                htmlFor={provider.id}
                className={`relative flex cursor-pointer items-center gap-4 p-4 border-2 rounded-xl transition-all ${
                  selectedProvider === provider.id
                    ? 'border-rentsure-blue bg-rentsure-blue/5'
                    : 'border-border hover:border-rentsure-blue/50'
                }`}
              >
                <input
                  type="radio"
                  id={provider.id}
                  name="payment-provider"
                  value={provider.id}
                  checked={selectedProvider === provider.id}
                  onChange={() => onProviderChange(provider.id)}
                  className="sr-only"
                />
                <span className="text-2xl">{provider.icon}</span>
                <div className="flex-1">
                  <p className="font-medium text-slate-900">{provider.label}</p>
                  <p className="text-sm text-slate-500">{provider.description}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-slate-900">
                    {formatAmount(amount, currency, provider.id)}
                  </p>
                  <p className="text-xs text-slate-500">{currency}</p>
                </div>
                {selectedProvider === provider.id && (
                  <div className="absolute -top-2 -right-2 w-5 h-5 bg-rentsure-blue text-white rounded-full flex items-center justify-center text-xs">
                    ✓
                  </div>
                )}
              </Label>
            </div>
          ))}
        </RadioGroup>
      </CardContent>
    </Card>
  );
}