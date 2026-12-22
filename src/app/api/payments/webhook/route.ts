import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2026-12-16.endive',
});

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!;

export async function POST(request: NextRequest) {
  const body = await request.text();
  const signature = request.headers.get('stripe-signature')!;

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
  } catch (err) {
    console.error('Webhook signature verification failed:', err);
    return NextResponse.json(
      { error: 'Webhook signature verification failed' },
      { status: 400 }
    );
  }

  try {
    switch (event.type) {
      case 'payment_intent.succeeded':
        await handlePaymentSucceeded(event.data.object as Stripe.PaymentIntent);
        break;

      case 'payment_intent.payment_failed':
        await handlePaymentFailed(event.data.object as Stripe.PaymentIntent);
        break;

      case 'payment_intent.canceled':
        await handlePaymentCanceled(event.data.object as Stripe.PaymentIntent);
        break;

      case 'charge.refunded':
        await handleChargeRefunded(event.data.object as Stripe.Charge);
        break;

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error('Error processing webhook:', error);
    return NextResponse.json(
      { error: 'Webhook handler failed' },
      { status: 500 }
    );
  }
}

async function handlePaymentSucceeded(paymentIntent: Stripe.PaymentIntent) {
  const { type, referenceId, referenceType } = paymentIntent.metadata;

  console.log(`Payment succeeded for ${type}: ${referenceId}`);

  // In a real app, you would update your database here
  // For example:
  // - Update application status to SUBMITTED (for APPLICATION_FEE)
  // - Create RentScore record (for RENT_SCORE)
  // - Record payment in payments table
  // - Send confirmation emails

  switch (type) {
    case 'APPLICATION_FEE':
      // Update application status, send notification to landlord
      await updateApplicationPaymentStatus(referenceId, 'COMPLETED');
      break;

    case 'RENT_SCORE':
      // Create rent score record, send notification to user
      await createRentScoreRecord(referenceId, paymentIntent);
      break;

    case 'DEPOSIT':
      // Update lease/deposit status
      await updateDepositStatus(referenceId, 'COMPLETED');
      break;

    case 'RENT':
      // Record rent payment
      await recordRentPayment(referenceId, paymentIntent);
      break;
  }
}

async function handlePaymentFailed(paymentIntent: Stripe.PaymentIntent) {
  const { type, referenceId, referenceType } = paymentIntent.metadata;

  console.log(`Payment failed for ${type}: ${referenceId}`);

  // Update payment status to FAILED
  await updatePaymentStatus(referenceId, type, 'FAILED', paymentIntent.last_payment_error?.message);
}

async function handlePaymentCanceled(paymentIntent: Stripe.PaymentIntent) {
  const { type, referenceId } = paymentIntent.metadata;

  console.log(`Payment canceled for ${type}: ${referenceId}`);

  await updatePaymentStatus(referenceId, type, 'CANCELED');
}

async function handleChargeRefunded(charge: Stripe.Charge) {
  const paymentIntentId = charge.payment_intent as string;
  const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);
  const { type, referenceId } = paymentIntent.metadata;

  console.log(`Charge refunded for ${type}: ${referenceId}`);

  await updatePaymentStatus(referenceId, type, 'REFUNDED');
}

// Database update functions (mock implementations)
async function updateApplicationPaymentStatus(applicationId: string, status: string) {
  console.log(`Updating application ${applicationId} payment status to ${status}`);
  // await db.applications.update({ where: { id: applicationId }, data: { paymentStatus: status } });
}

async function createRentScoreRecord(packageId: string, paymentIntent: Stripe.PaymentIntent) {
  console.log(`Creating rent score record for package ${packageId}`);
  // await db.rentScores.create({ data: { package: packageId, paymentIntentId: paymentIntent.id, ... } });
}

async function updateDepositStatus(referenceId: string, status: string) {
  console.log(`Updating deposit ${referenceId} status to ${status}`);
}

async function recordRentPayment(referenceId: string, paymentIntent: Stripe.PaymentIntent) {
  console.log(`Recording rent payment for ${referenceId}`);
}

async function updatePaymentStatus(referenceId: string, type: string, status: string, error?: string) {
  console.log(`Updating payment status for ${type} ${referenceId} to ${status}`);
  // await db.payments.update({ where: { referenceId, type }, data: { status, error } });
}