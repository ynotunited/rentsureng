import { NextRequest, NextResponse } from 'next/server';

const PAYSTACK_SECRET_KEY = process.env.PAYSTACK_SECRET_KEY!;
const PAYSTACK_BASE_URL = 'https://api.paystack.co';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      amount,
      currency = 'NGN',
      email,
      type,
      referenceId,
      referenceType,
      metadata = {},
      callbackUrl,
      channels = ['card', 'bank', 'ussd', 'qr', 'mobile_money', 'bank_transfer'],
    } = body;

    // Validate required fields
    if (!amount || !email || !type || !referenceId || !referenceType) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Validate amount is positive
    if (amount <= 0) {
      return NextResponse.json(
        { success: false, error: 'Amount must be positive' },
        { status: 400 }
      );
    }

    // Generate unique reference
    const reference = `RENT_${type}_${referenceId}_${Date.now()}`;

    // Create Paystack transaction
    const response = await fetch(`${PAYSTACK_BASE_URL}/transaction/initialize`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${PAYSTACK_SECRET_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount,
        currency,
        email,
        reference,
        callback_url: callbackUrl,
        channels,
        metadata: {
          type,
          referenceId,
          referenceType,
          ...metadata,
        },
      }),
    });

    const data = await response.json();

    if (!data.status) {
      console.error('Paystack initialization failed:', data);
      return NextResponse.json(
        { success: false, error: data.message || 'Failed to initialize Paystack payment' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        reference: data.data.reference,
        accessCode: data.data.access_code,
        authorizationUrl: data.data.authorization_url,
      },
    });
  } catch (error) {
    console.error('Error initializing Paystack payment:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to initialize payment' },
      { status: 500 }
    );
  }
}