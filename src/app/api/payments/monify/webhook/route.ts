import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';

const MONIFY_SECRET_KEY = process.env.MONIFY_SECRET_KEY!;

export async function POST(request: NextRequest) {
  const body = await request.text();
  const signature = request.headers.get('x-monify-signature')!;

  // Verify webhook signature (Monify uses HMAC SHA512)
  const hash = crypto
    .createHmac('sha512', MONIFY_SECRET_KEY)
    .update(body)
    .digest('hex');

  if (hash !== signature) {
    console.error('Monify webhook signature verification failed');
    return NextResponse.json(
      { error: 'Webhook signature verification failed' },
      { status: 400 }
    );
  }

  let event: any;

  try {
    event = JSON.parse(body);
  } catch (err) {
    console.error('Invalid JSON in webhook body:', err);
    return NextResponse.json(
      { error: 'Invalid JSON' },
      { status: 400 }
    );
  }

  try {
    switch (event.eventType) {
      case 'SUCCESSFUL_TRANSACTION':
        await handleSuccessfulTransaction(event.data);
        break;

      case 'FAILED_TRANSACTION':
        await handleFailedTransaction(event.data);
        break;

      case 'SETTLEMENT_COMPLETED':
        await handleSettlementCompleted(event.data);
        break;

      default:
        console.log(`Unhandled Monify event type: ${event.eventType}`);
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error('Error processing Monify webhook:', error);
    return NextResponse.json(
      { error: 'Webhook handler failed' },
      { status: 500 }
    );
  }
}

async function handleSuccessfulTransaction(data: any) {
  const {
    transactionReference,
    amount,
    currency,
    paymentReference,
    paymentDescription,
    status,
    paymentMethod,
    paidOn,
    customer,
    metadata,
    settlementAmount,
    appFee,
  } = data;

  const meta = metadata || {};
  const { type, referenceId, referenceType } = meta;

  console.log(`Monify payment succeeded for ${type}: ${referenceId}`);

  switch (type) {
    case 'APPLICATION_FEE':
      await updateApplicationPaymentStatus(referenceId, 'COMPLETED', transactionReference);
      break;

    case 'RENT_SCORE':
      await createRentScoreRecord(referenceId, transactionReference, data);
      break;

    case 'DEPOSIT':
      await updateDepositStatus(referenceId, 'COMPLETED', transactionReference);
      break;

    case 'RENT':
      await recordRentPayment(referenceId, transactionReference, data);
      break;

    case 'SUBSCRIPTION':
      await activateSubscription(referenceId, transactionReference, data);
      break;
  }
}

async function handleFailedTransaction(data: any) {
  const {
    transactionReference,
    amount,
    currency,
    paymentReference,
    paymentDescription,
    status,
    paymentMethod,
    customer,
    metadata,
  } = data;

  const meta = metadata || {};
  const { type, referenceId, referenceType } = meta;

  console.log(`Monify payment failed for ${type}: ${referenceId} - ${status}`);

  await updatePaymentStatus(referenceId, type, 'FAILED', status);
}

async function handleSettlementCompleted(data: any) {
  console.log('Monify settlement completed:', data.settlementReference);
  // Handle settlement completion (e.g., payouts to landlords/agents)
}

// Database update functions (mock implementations - replace with actual DB calls)
async function updateApplicationPaymentStatus(applicationId: string, status: string, gatewayReference: string) {
  console.log(`Updating application ${applicationId} payment status to ${status} with gateway ref ${gatewayReference}`);
}

async function createRentScoreRecord(packageId: string, gatewayReference: string, paymentData: any) {
  console.log(`Creating rent score record for package ${packageId} with gateway ref ${gatewayReference}`);
}

async function updateDepositStatus(referenceId: string, status: string, gatewayReference: string) {
  console.log(`Updating deposit ${referenceId} status to ${status} with gateway ref ${gatewayReference}`);
}

async function recordRentPayment(referenceId: string, gatewayReference: string, paymentData: any) {
  console.log(`Recording rent payment for ${referenceId} with gateway ref ${gatewayReference}`);
}

async function activateSubscription(subscriptionId: string, gatewayReference: string, paymentData: any) {
  console.log(`Activating subscription ${subscriptionId} with gateway ref ${gatewayReference}`);
}

async function updatePaymentStatus(referenceId: string, type: string, status: string, error?: string) {
  console.log(`Updating payment status for ${type} ${referenceId} to ${status}${error ? `: ${error}` : ''}`);
}