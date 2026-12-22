import { NextRequest, NextResponse } from 'next/server';

const MONIFY_BASE_URL = process.env.MONIFY_BASE_URL || 'https://api.monify.com';
const MONIFY_API_KEY = process.env.MONIFY_API_KEY!;
const MONIFY_SECRET_KEY = process.env.MONIFY_SECRET_KEY!;

function getAuthToken(): string {
  const credentials = `${MONIFY_API_KEY}:${MONIFY_SECRET_KEY}`;
  return Buffer.from(credentials).toString('base64');
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const transactionReference = searchParams.get('transactionReference');

    if (!transactionReference) {
      return NextResponse.json(
        { success: false, error: 'Transaction reference is required' },
        { status: 400 }
      );
    }

    // Verify Monify transaction
    const response = await fetch(`${MONIFY_BASE_URL}/v1/merchant/transactions/${transactionReference}`, {
      method: 'GET',
      headers: {
        'Authorization': `Basic ${getAuthToken()}`,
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

    return NextResponse.json({
      success: true,
      data: data.responseBody,
    });
  } catch (error) {
    console.error('Error verifying Monify payment:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to verify payment' },
      { status: 500 }
    );
  }
}