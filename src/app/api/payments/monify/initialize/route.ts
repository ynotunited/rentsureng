import { NextRequest, NextResponse } from 'next/server';

const MONIFY_BASE_URL = process.env.MONIFY_BASE_URL || 'https://api.monify.com';
const MONIFY_API_KEY = process.env.MONIFY_API_KEY!;
const MONIFY_SECRET_KEY = process.env.MONIFY_SECRET_KEY!;
const MONIFY_CONTRACT_CODE = process.env.MONIFY_CONTRACT_CODE!;

// Generate base64 encoded auth token
function getAuthToken(): string {
  const credentials = `${MONIFY_API_KEY}:${MONIFY_SECRET_KEY}`;
  return Buffer.from(credentials).toString('base64');
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      amount,
      currency = 'NGN',
      customerName,
      customerEmail,
      paymentReference,
      paymentDescription,
      type,
      referenceId,
      referenceType,
      metadata = {},
      redirectUrl,
      paymentMethods = ['CARD', 'ACCOUNT_TRANSFER', 'USSD'],
      incomeSplitConfig,
    } = body;

    // Validate required fields
    if (!amount || !customerName || !customerEmail || !paymentReference || !paymentDescription || !type || !referenceId || !referenceType) {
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

    // Initialize Monify transaction
    const response = await fetch(`${MONIFY_BASE_URL}/v1/merchant/transactions/init-transaction`, {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${getAuthToken()}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount,
        currency,
        customerName,
        customerEmail,
        paymentReference,
        paymentDescription,
        contractCode: MONIFY_CONTRACT_CODE,
        redirectUrl,
        paymentMethods,
        metadata: {
          type,
          referenceId,
          referenceType,
          ...metadata,
        },
        incomeSplitConfig,
      }),
    });

    const data = await response.json();

    if (!data.requestSuccessful) {
      console.error('Monify initialization failed:', data);
      return NextResponse.json(
        { success: false, error: data.responseMessage || 'Failed to initialize Monify payment' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        transactionReference: data.responseBody.transactionReference,
        checkoutUrl: data.responseBody.checkoutUrl,
        authorizationUrl: data.responseBody.checkoutUrl, // Monify uses checkoutUrl
      },
    });
  } catch (error) {
    console.error('Error initializing Monify payment:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to initialize payment' },
      { status: 500 }
    );
  }
}