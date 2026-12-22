import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2026-12-16.endive',
});

const PAYSTACK_SECRET_KEY = process.env.PAYSTACK_SECRET_KEY!;
const PAYSTACK_BASE_URL = 'https://api.paystack.co';

const MONIFY_BASE_URL = process.env.MONIFY_BASE_URL || 'https://api.monify.com';
const MONIFY_API_KEY = process.env.MONIFY_API_KEY!;
const MONIFY_SECRET_KEY = process.env.MONIFY_SECRET_KEY!;

function getMonifyAuthToken(): string {
  const credentials = `${MONIFY_API_KEY}:${MONIFY_SECRET_KEY}`;
  return Buffer.from(credentials).toString('base64');
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const provider = searchParams.get('provider') as 'stripe' | 'paystack' | 'monify';
    const reference = searchParams.get('reference');
    const paymentIntentId = searchParams.get('paymentIntentId');
    const transactionReference = searchParams.get('transactionReference');

    if (!provider) {
      return NextResponse.json(
        { success: false, error: 'Provider is required' },
        { status: 400 }
      );
    }

    let result: any;

    switch (provider) {
      case 'stripe': {
        if (!paymentIntentId) {
          return NextResponse.json(
            { success: false, error: 'Payment intent ID is required for Stripe' },
            { status: 400 }
          );
        }

        const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);
        const charges = await stripe.charges.list({
          payment_intent: paymentIntentId,
          limit: 10,
        });
        result = {
          success: true,
          data: {
            id: paymentIntent.id,
            status: paymentIntent.status,
            amount: paymentIntent.amount,
            currency: paymentIntent.currency,
            metadata: paymentIntent.metadata,
            charges: charges.data ?? [],
          },
        };
        break;
      }

      case 'paystack': {
        if (!reference) {
          return NextResponse.json(
            { success: false, error: 'Reference is required for Paystack' },
            { status: 400 }
          );
        }

        const response = await fetch(`${PAYSTACK_BASE_URL}/transaction/verify/${reference}`, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${PAYSTACK_SECRET_KEY}`,
            'Content-Type': 'application/json',
          },
        });

        const data = await response.json();

        if (!data.status) {
          return NextResponse.json(
            { success: false, error: data.message || 'Failed to verify Paystack payment' },
            { status: 500 }
          );
        }

        result = {
          success: true,
          data: data.data,
        };
        break;
      }

      case 'monify': {
        if (!transactionReference) {
          return NextResponse.json(
            { success: false, error: 'Transaction reference is required for Monify' },
            { status: 400 }
          );
        }

        const response = await fetch(`${MONIFY_BASE_URL}/v1/merchant/transactions/${transactionReference}`, {
          method: 'GET',
          headers: {
            'Authorization': `Basic ${getMonifyAuthToken()}`,
            'Content-Type': 'application/json',
          },
        });

        const data = await response.json();

        if (!data.requestSuccessful) {
          return NextResponse.json(
            { success: false, error: data.responseMessage || 'Failed to verify Monify payment' },
            { status: 500 }
          );
        }

        result = {
          success: true,
          data: data.responseBody,
        };
        break;
      }

      default:
        return NextResponse.json(
          { success: false, error: `Unsupported provider: ${provider}` },
          { status: 400 }
        );
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error('Error verifying payment:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to verify payment' },
      { status: 500 }
    );
  }
}