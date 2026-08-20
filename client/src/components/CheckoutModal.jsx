import React, { useState } from 'react';
import axios from 'axios';
import confetti from 'canvas-confetti';
import {
  X,
  ShieldCheck,
  CheckCircle2,
  Lock,
  CreditCard,
  AlertTriangle,
  Layers,
  ArrowRight,
  ExternalLink,
} from 'lucide-react';

export default function CheckoutModal({
  isOpen,
  onClose,
  orderDraft,
  sessionId,
  onPaymentSuccess,
  onPaymentFailure,
}) {
  const [customer, setCustomer] = useState({
    name: 'Alex Johnson',
    email: 'alex.buyer@example.com',
    phone: '9876543210',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusStep, setStatusStep] = useState('review'); // 'review' | 'validating' | 'authorizing' | 'success' | 'failed'
  const [completedOrder, setCompletedOrder] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');

  if (!isOpen || !orderDraft) return null;

  const handleAuthorizeAndPay = async () => {
    setIsSubmitting(true);
    setErrorMessage('');
    setStatusStep('validating');

    try {
      // Step 1: Create validated order on backend
      const createRes = await axios.post('/api/payments/create-order', {
        items: orderDraft.items,
        sessionId,
        customerInfo: customer,
      });

      const { orderId, razorpayOrderId, amount, currency, keyId } = createRes.data;

      setStatusStep('authorizing');

      // Step 2: Open Razorpay JS Checkout or simulate test mode
      const isMockKey = !keyId || keyId === 'rzp_test_mock_razorgrow' || keyId === 'YOUR_RAZORPAY_KEY_ID';

      if (window.Razorpay && !isMockKey) {
        const options = {
          key: keyId,
          amount: Math.round(amount * 100),
          currency: currency || 'INR',
          name: 'RazorGrow AI Merchant Store',
          description: 'Autonomous Bounded Agent Order Checkout',
          image: 'https://razorpay.com/favicon.ico',
          order_id: razorpayOrderId,
          prefill: {
            name: customer.name,
            email: customer.email,
            contact: customer.phone,
          },
          theme: {
            color: '#3395ff',
          },
          handler: async function (response) {
            try {
              const verifyRes = await axios.post('/api/payments/verify', {
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                orderId,
                sessionId,
              });

              triggerSuccess(verifyRes.data.order);
            } catch (vErr) {
              handleFailure(orderId, vErr.response?.data?.error || 'Signature verification failed.');
            }
          },
          modal: {
            ondismiss: async function () {
              await axios.post('/api/payments/failure', {
                orderId,
                reason: 'User closed Razorpay payment modal before authorization.',
                sessionId,
              });
              setIsSubmitting(false);
              setStatusStep('review');
              onPaymentFailure?.('Checkout modal was closed before completing payment.');
            },
          },
        };

        const rzpPayment = new window.Razorpay(options);
        rzpPayment.open();
      } else {
        // Direct Sandbox Test Verification Flow
        // This ensures full instant testing without requiring active Razorpay credentials
        setTimeout(async () => {
          try {
            const mockPaymentId = `pay_rzp_mock_${Date.now()}`;
            const verifyRes = await axios.post('/api/payments/verify', {
              razorpay_order_id: razorpayOrderId,
              razorpay_payment_id: mockPaymentId,
              razorpay_signature: 'test_sandbox_signature_verified',
              orderId,
              sessionId,
            });

            triggerSuccess(verifyRes.data.order);
          } catch (mErr) {
            handleFailure(orderId, mErr.message);
          }
        }, 1200);
      }
    } catch (err) {
      console.error('Checkout creation error:', err);
      setErrorMessage(err.response?.data?.error || err.message || 'Failed to initialize checkout.');
      setStatusStep('failed');
      setIsSubmitting(false);
    }
  };

  const triggerSuccess = (order) => {
    setCompletedOrder(order);
    setStatusStep('success');
    setIsSubmitting(false);

    // Fire celebratory confetti
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#3395ff', '#10b981', '#ffffff', '#00d2ff'],
    });

    onPaymentSuccess?.(order);
  };

  const handleFailure = async (orderId, reason) => {
    setStatusStep('failed');
    setErrorMessage(reason);
    setIsSubmitting(false);
    await axios.post('/api/payments/failure', { orderId, reason, sessionId });
    onPaymentFailure?.(reason);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-lg bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl shadow-blue-500/10 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-800 bg-slate-950/50">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-100">
                {statusStep === 'success' ? 'Order Confirmed & Paid' : 'Bounded Checkout Authorization'}
              </h3>
              <p className="text-xs text-slate-400">Razorpay Test Mode • Verified Database Pricing</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-5 space-y-4 max-h-[80vh] overflow-y-auto">
          {statusStep === 'success' ? (
            /* Success State */
            <div className="text-center py-6 space-y-4">
              <div className="w-16 h-16 rounded-full bg-emerald-500/20 border-2 border-emerald-500 text-emerald-400 flex items-center justify-center mx-auto animate-bounce">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <div>
                <h4 className="text-lg font-bold text-slate-100">Payment Authorized & Verified!</h4>
                <p className="text-xs text-slate-400 mt-1 max-w-xs mx-auto">
                  Your payment was cryptographically verified. Inventory has been updated in MongoDB.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-left text-xs space-y-2 font-mono">
                <div className="flex justify-between text-slate-400">
                  <span>Order ID:</span>
                  <span className="text-slate-200">{completedOrder?._id}</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Razorpay Order ID:</span>
                  <span className="text-blue-400">{completedOrder?.razorpayOrderId}</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Payment ID:</span>
                  <span className="text-emerald-400">{completedOrder?.razorpayPaymentId}</span>
                </div>
                <div className="flex justify-between text-slate-400 pt-2 border-t border-slate-800 font-bold">
                  <span className="text-slate-200">Amount Paid:</span>
                  <span className="text-emerald-400">₹{completedOrder?.totalAmount?.toLocaleString()}</span>
                </div>
              </div>

              <button
                onClick={onClose}
                className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs shadow-lg shadow-emerald-500/20 transition-all"
              >
                Done & Return to Conversation
              </button>
            </div>
          ) : (
            /* Review & Authorize State */
            <>
              {/* Safety Protocol Banner */}
              <div className="p-3.5 rounded-xl bg-blue-950/40 border border-blue-500/30 flex items-start gap-3">
                <Lock className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
                <div className="text-xs space-y-1">
                  <div className="font-semibold text-blue-300">Bounded Agentic Guardrail Enforced</div>
                  <p className="text-slate-300 leading-relaxed text-[11px]">
                    The AI prepared this draft, but transaction execution requires explicit human authorization.
                    Prices are strictly matched against the database to prevent pricing hallucinations.
                  </p>
                </div>
              </div>

              {/* Order Items Table */}
              <div>
                <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 font-mono">
                  Order Breakdown
                </h4>
                <div className="rounded-xl border border-slate-800 bg-slate-950/70 divide-y divide-slate-800/80 overflow-hidden">
                  {orderDraft.items.map((item, index) => (
                    <div key={index} className="p-3 flex items-center justify-between text-xs">
                      <div>
                        <div className="font-medium text-slate-200">{item.name}</div>
                        <div className="text-[11px] text-slate-500">
                          Qty: {item.quantity} × ₹{item.price?.toLocaleString()}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded text-[10px] bg-emerald-950 text-emerald-400 border border-emerald-800/70 font-mono">
                          ✓ Verified
                        </span>
                        <span className="font-mono font-bold text-slate-100">
                          ₹{(item.price * item.quantity).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  ))}
                  <div className="p-3 bg-slate-900/60 flex items-center justify-between text-xs font-semibold">
                    <span className="text-slate-300">Total Validated Price</span>
                    <span className="text-base font-bold text-emerald-400 font-mono">
                      ₹{orderDraft.totalAmount?.toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>

              {/* Customer Prefill Form */}
              <div>
                <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 font-mono">
                  Billing & Contact Details
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Full Name</label>
                    <input
                      type="text"
                      value={customer.name}
                      onChange={(e) => setCustomer({ ...customer, name: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-700/80 rounded-lg px-3 py-1.5 text-slate-200 focus:outline-none focus:border-blue-500 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Phone Number</label>
                    <input
                      type="text"
                      value={customer.phone}
                      onChange={(e) => setCustomer({ ...customer, phone: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-700/80 rounded-lg px-3 py-1.5 text-slate-200 focus:outline-none focus:border-blue-500 text-xs"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] text-slate-400 mb-1">Email Address</label>
                    <input
                      type="email"
                      value={customer.email}
                      onChange={(e) => setCustomer({ ...customer, email: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-700/80 rounded-lg px-3 py-1.5 text-slate-200 focus:outline-none focus:border-blue-500 text-xs"
                    />
                  </div>
                </div>
              </div>

              {errorMessage && (
                <div className="p-3 rounded-xl bg-red-950/50 border border-red-800 text-red-300 text-xs flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 text-red-400" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {/* Action Trigger Button */}
              <div className="pt-2">
                <button
                  onClick={handleAuthorizeAndPay}
                  disabled={isSubmitting}
                  className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-blue-600 via-sky-500 to-emerald-500 hover:from-blue-500 hover:to-emerald-400 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-blue-500/25 transition-all disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>
                        {statusStep === 'validating'
                          ? 'Validating Database Prices...'
                          : 'Opening Razorpay Gateway...'}
                      </span>
                    </>
                  ) : (
                    <>
                      <CreditCard className="w-4 h-4" />
                      <span>Authorize & Pay ₹{orderDraft.totalAmount?.toLocaleString()}</span>
                    </>
                  )}
                </button>
                <p className="text-[10px] text-center text-slate-500 mt-2">
                  Powered by Official Razorpay Node SDK & Client JS • Test Mode Sandbox
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
