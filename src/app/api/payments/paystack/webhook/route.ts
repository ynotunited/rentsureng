import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';

const PAYSTACK_SECRET_KEY = process.env.PAYSTACK_SECRET_KEY!;

export async function POST(request: NextRequest) {
  const body = await request.text();
  const signature = request.headers.get('x-paystack-signature')!;

  // Verify webhook signature
  const hash = crypto
    .createHmac('sha512', PAYSTACK_SECRET_KEY)
    .update(body)
    .digest('hex');

  if (hash !== signature) {
    console.error('Paystack webhook signature verification failed');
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
    switch (event.event) {
      case 'charge.success':
        await handleChargeSuccess(event.data);
        break;

      case 'charge.failed':
        await handleChargeFailed(event.data);
        break;

      case 'transfer.success':
        await handleTransferSuccess(event.data);
        break;

      case 'transfer.failed':
        await handleTransferFailed(event.data);
        break;

      default:
        console.log(`Unhandled Paystack event type: ${event.event}`);
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error('Error processing Paystack webhook:', error);
    return NextResponse.json(
      { error: 'Webhook handler failed' },
      { status: 500 }
    );
  }
}

async function handleChargeSuccess(data: any) {
  const { reference, amount, currency, status, gateway_response, paid_at, channel, metadata } = data;
  const { type, referenceId, referenceType } = metadata || {};

  console.log(`Paystack payment succeeded for ${type}: ${referenceId}`);

  // In a real app, you would update your database here
  // For example:
  // - Update application status to SUBMITTED (for APPLICATION_FEE)
  // - Create RentScore record (for RENT_SCORE)
  // - Record payment in payments table
  // - Send confirmation emails

  switch (type) {
    case 'APPLICATION_FEE':
      // Update application status, send notification to landlord
      await updateApplicationPaymentStatus(referenceId, 'COMPLETED', reference);
      break;

    case 'RENT_SCORE':
      // Create rent score record, send notification to user
      await createRentScoreRecord(referenceId, reference, data);
      break;

    case 'DEPOSIT':
      // Update lease/deposit status
      await updateDepositStatus(referenceId, 'COMPLETED', reference);
      break;

    case 'RENT':
      // Record rent payment
      await recordRentPayment(referenceId, reference, data);
      break;

    case 'SUBSCRIPTION':
      // Activate subscription
      await activateSubscription(referenceId, reference, data);
      break;
  }
}

async function handleChargeFailed(data: any) {
  const { reference, amount, currency, status, gateway_response, metadata } = data;
  const { type, referenceId, referenceType } = metadata || {};

  console.log(`Paystack payment failed for ${type}: ${referenceId} - ${gateway_response}`);

  // Update payment status to FAILED
  await updatePaymentStatus(referenceId, type, 'FAILED', gateway_response);
}

async function handleTransferSuccess(data: any) {
  console.log('Paystack transfer succeeded:', data.reference);
  // Handle transfer success (e.g., payouts to landlords/agents)
}

async function handleTransferFailed(data: any) {
  console.log('Paystack transfer failed:', data.reference);
  // Handle transfer failure
}

// Database update functions (mock implementations - replace with actual DB calls)
async function updateApplicationPaymentStatus(applicationId: string, status: string, gatewayReference: string) {
  console.log(`Updating application ${applicationId} payment status to ${status} with gateway ref ${gatewayReference}`);
  // await db.applications.update({ where: { id: applicationId }, data: { paymentStatus: status, gatewayReference } });
}

async function createRentScoreRecord(packageId: string, gatewayReference: string, paymentData: any) {
  console.log(`Creating rent score record for package ${packageId} with gateway ref ${gatewayReference}`);
  // await db.rentScores.create({ data: { package: packageId, gatewayReference, paymentData, ... } });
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
  // await db.payments.update({ where: { referenceId, type }, data: { status, error } });
}