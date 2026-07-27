import React, { useState } from 'react';
import { 
  X, 
  Zap, 
  CheckCircle, 
  Sparkles, 
  Crown, 
  ShieldCheck, 
  Bot, 
  FileText, 
  Clock, 
  CreditCard,
  Loader2,
  Check,
  Lock,
  ArrowLeft,
  Receipt,
  AlertCircle
} from 'lucide-react';
import { activateProSubscription } from '../lib/storage';
import { UserStats } from '../types';

interface PricingModalProps {
  isOpen: boolean;
  onClose: () => void;
  userStats: UserStats;
  onStatsUpdated: (stats: UserStats) => void;
  userId?: string;
}

export const PricingModal: React.FC<PricingModalProps> = ({
  isOpen,
  onClose,
  userStats,
  onStatsUpdated,
  userId
}) => {
  const [step, setStep] = useState<'plans' | 'checkout' | 'receipt'>('plans');
  const [billingCycle, setBillingCycle] = useState<'weekly' | 'monthly'>('weekly');
  
  // Checkout Form State
  const [cardName, setCardName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvc, setCvc] = useState('');
  const [zip, setZip] = useState('');
  const [country, setCountry] = useState('United States');
  const [formError, setFormError] = useState<string | null>(null);

  const [isProcessing, setIsProcessing] = useState(false);
  const [lastReceipt, setLastReceipt] = useState<{
    id: string;
    amount: string;
    cycle: string;
    date: string;
    nextBillingDate: string;
    cardLast4: string;
  } | null>(null);

  if (!isOpen) return null;

  const planPrice = billingCycle === 'weekly' ? '$2.00' : '$7.00';
  const planPeriod = billingCycle === 'weekly' ? 'week' : 'month';

  // Format Card Number input with spaces
  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/\D/g, '').slice(0, 16);
    const formatted = raw.replace(/(\d{4})/g, '$1 ').trim();
    setCardNumber(formatted);
  };

  // Format Expiry MM/YY
  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let raw = e.target.value.replace(/\D/g, '').slice(0, 4);
    if (raw.length >= 3) {
      raw = `${raw.slice(0, 2)}/${raw.slice(2)}`;
    }
    setExpiry(raw);
  };

  // Quick fill demo card credentials
  const fillDemoCard = () => {
    setCardName('Alex Johnson');
    setCardNumber('4242 4242 4242 4242');
    setExpiry('12/28');
    setCvc('888');
    setZip('90210');
    setFormError(null);
  };

  const handleStartCheckout = () => {
    setFormError(null);
    setStep('checkout');
  };

  const handleProcessPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    // Form validations
    if (!cardName.trim()) {
      setFormError('Please enter the name as shown on your card.');
      return;
    }
    const cleanNum = cardNumber.replace(/\s/g, '');
    if (cleanNum.length < 15) {
      setFormError('Please enter a valid 16-digit card number.');
      return;
    }
    if (expiry.length < 5) {
      setFormError('Please enter a valid expiration date (MM/YY).');
      return;
    }
    if (cvc.length < 3) {
      setFormError('Please enter a valid CVC security code.');
      return;
    }

    setIsProcessing(true);

    try {
      // Simulate secure instant gateway payment verification
      await new Promise((resolve) => setTimeout(resolve, 1200));

      const transactionId = `INV-${Math.floor(100000 + Math.random() * 900000)}`;
      const updatedStats = await activateProSubscription(userId);
      onStatsUpdated(updatedStats);

      const today = new Date();
      const nextBilling = new Date();
      if (billingCycle === 'weekly') {
        nextBilling.setDate(today.getDate() + 7);
      } else {
        nextBilling.setMonth(today.getMonth() + 1);
      }

      setLastReceipt({
        id: transactionId,
        amount: planPrice,
        cycle: planPeriod,
        date: today.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        nextBillingDate: nextBilling.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        cardLast4: cleanNum.slice(-4) || '4242',
      });

      setIsProcessing(false);
      setStep('receipt');
    } catch (err: any) {
      console.error(err);
      setFormError(err.message || 'Payment processing failed. Please try again.');
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fade-in">
      <div 
        className="relative w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Glow Top Border */}
        <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-400" />

        {/* Close Button */}
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 p-2.5 rounded-full bg-slate-800/80 text-slate-400 hover:text-white hover:bg-slate-700 transition-colors z-10 cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>

        {/* --- STEP 1: PLANS OVERVIEW --- */}
        {step === 'plans' && (
          <div className="p-6 md:p-8 space-y-6 max-h-[90vh] overflow-y-auto">
            {/* Header Badge */}
            <div className="text-center space-y-2">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs font-bold uppercase tracking-wider">
                <Sparkles className="h-4 w-4 text-amber-400" />
                <span>Upgrade Your Learning Power</span>
              </div>
              <h2 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
                Unlock KeyFlow AI Pro
              </h2>
              <p className="text-slate-400 text-sm max-w-md mx-auto">
                Supercharge your study sessions with unlimited AI tutor conversations and instant image breakdown.
              </p>
            </div>

            {/* Billing Toggle */}
            <div className="flex justify-center">
              <div className="inline-flex p-1 bg-slate-950 border border-slate-800 rounded-xl text-xs font-semibold">
                <button
                  onClick={() => setBillingCycle('weekly')}
                  className={`px-4 py-2 rounded-lg transition-all cursor-pointer ${
                    billingCycle === 'weekly' 
                      ? 'bg-indigo-600 text-white shadow-md' 
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Weekly Billing ($2/wk)
                </button>
                <button
                  onClick={() => setBillingCycle('monthly')}
                  className={`px-4 py-2 rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
                    billingCycle === 'monthly' 
                      ? 'bg-indigo-600 text-white shadow-md' 
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <span>Monthly Billing ($7/mo)</span>
                  <span className="bg-emerald-500/20 text-emerald-300 text-[10px] px-1.5 py-0.5 rounded-full border border-emerald-500/30 font-bold">
                    Save 15%
                  </span>
                </button>
              </div>
            </div>

            {/* Plan Cards Comparison */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              {/* Free Card */}
              <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-5 space-y-4 flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-bold text-slate-200">Free Starter</h3>
                      <p className="text-xs text-slate-400">Basic daily study limits</p>
                    </div>
                    <span className="text-xl font-bold text-slate-300">$0</span>
                  </div>

                  <hr className="border-slate-800" />

                  <ul className="space-y-2 text-xs text-slate-300">
                    <li className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-slate-400 shrink-0" />
                      <span><strong>5 AI Tutor chats</strong> per day</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <FileText className="h-4 w-4 text-slate-400 shrink-0" />
                      <span><strong>3 Image breakdowns</strong> per day</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-emerald-500 shrink-0" />
                      <span>Basic flashcards & quizzes</span>
                    </li>
                    <li className="flex items-center gap-2 text-slate-500">
                      <X className="h-4 w-4 text-slate-600 shrink-0" />
                      <span className="line-through">Priority AI response speed</span>
                    </li>
                  </ul>
                </div>

                <button
                  disabled
                  className="w-full py-2.5 px-4 rounded-xl bg-slate-800/80 text-slate-400 font-semibold text-xs text-center cursor-default"
                >
                  {userStats.isPro ? 'Included' : 'Current Plan'}
                </button>
              </div>

              {/* Pro Card (Highlighted) */}
              <div className="relative bg-gradient-to-b from-indigo-950/40 via-slate-900 to-slate-950 border-2 border-indigo-500/80 rounded-2xl p-5 space-y-4 shadow-xl flex flex-col justify-between overflow-hidden">
                <div className="absolute -top-3 right-4 px-3 py-0.5 rounded-full bg-gradient-to-r from-amber-400 to-indigo-500 text-slate-950 text-[10px] font-extrabold uppercase tracking-wider shadow">
                  MOST POPULAR
                </div>

                <div className="space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <h3 className="font-bold text-white text-lg">Pro Member</h3>
                        <Crown className="h-4 w-4 text-amber-400 fill-amber-400/20" />
                      </div>
                      <p className="text-xs text-indigo-300">Unrestricted learning speed</p>
                    </div>
                    <div className="text-right">
                      <span className="text-2xl font-black text-white">
                        {billingCycle === 'weekly' ? '$2' : '$7'}
                      </span>
                      <span className="text-xs text-slate-400 font-normal">
                        /{billingCycle === 'weekly' ? 'week' : 'month'}
                      </span>
                    </div>
                  </div>

                  <hr className="border-indigo-500/20" />

                  <ul className="space-y-2.5 text-xs text-slate-200">
                    <li className="flex items-center gap-2">
                      <Bot className="h-4 w-4 text-indigo-400 shrink-0" />
                      <span><strong className="text-white font-bold">UNLIMITED</strong> AI Tutor conversations</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Zap className="h-4 w-4 text-amber-400 shrink-0" />
                      <span><strong className="text-white font-bold">UNLIMITED</strong> Image & PDF breakdowns</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Sparkles className="h-4 w-4 text-cyan-400 shrink-0" />
                      <span>Instant priority AI response generation</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0" />
                      <span>Full concept step-by-step diagramming</span>
                    </li>
                  </ul>
                </div>

                <button
                  onClick={handleStartCheckout}
                  className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-indigo-500 via-indigo-600 to-purple-600 hover:from-indigo-400 hover:to-purple-500 text-white font-bold text-sm shadow-lg shadow-indigo-500/25 flex items-center justify-center gap-2 transition-all transform active:scale-95 cursor-pointer"
                >
                  <CreditCard className="h-4 w-4" />
                  <span>Proceed to Billing ({planPrice}/{planPeriod})</span>
                </button>
              </div>
            </div>

            {/* Footer Trust Note */}
            <div className="text-center pt-2 text-[11px] text-slate-500 space-y-1">
              <p className="flex items-center justify-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
                <span>Cancel anytime. Instant activation with secure encrypted checkout.</span>
              </p>
            </div>
          </div>
        )}

        {/* --- STEP 2: CHECKOUT & PAYMENT FORM --- */}
        {step === 'checkout' && (
          <form onSubmit={handleProcessPayment} className="p-6 md:p-8 space-y-6 max-h-[90vh] overflow-y-auto">
            {/* Top Navigation Bar */}
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <button
                type="button"
                onClick={() => setStep('plans')}
                className="flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Change Plan</span>
              </button>

              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                <Lock className="h-3.5 w-3.5 text-emerald-400" />
                <span>256-Bit SSL Encrypted Checkout</span>
              </div>
            </div>

            {/* Plan Order Summary */}
            <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                    <Crown className="h-4 w-4 text-amber-400" />
                    <span>KeyFlow AI Pro ({billingCycle === 'weekly' ? 'Weekly' : 'Monthly'})</span>
                  </h3>
                  <p className="text-xs text-slate-400">Unlimited AI Tutor chats & image analysis</p>
                </div>
                <div className="text-right">
                  <span className="text-lg font-black text-white">{planPrice}</span>
                  <span className="text-xs text-slate-400">/{planPeriod}</span>
                </div>
              </div>

              <hr className="border-slate-800" />

              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Subtotal</span>
                <span>{planPrice}</span>
              </div>
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Taxes & Fees</span>
                <span>$0.00</span>
              </div>
              <div className="flex items-center justify-between text-sm font-bold text-white pt-1 border-t border-slate-800/80">
                <span>Total Due Today</span>
                <span className="text-indigo-400">{planPrice}</span>
              </div>
            </div>

            {/* Demo Helper Button */}
            <div className="flex items-center justify-between bg-indigo-950/40 border border-indigo-500/20 rounded-xl p-3 text-xs">
              <div className="flex items-center gap-2 text-indigo-200">
                <Sparkles className="h-4 w-4 text-amber-400 shrink-0" />
                <span>Testing? Click to auto-fill sample payment details:</span>
              </div>
              <button
                type="button"
                onClick={fillDemoCard}
                className="px-3 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-[11px] shadow transition-all cursor-pointer shrink-0"
              >
                Auto-Fill Demo Card
              </button>
            </div>

            {/* Error Message */}
            {formError && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            {/* Credit Card Input Form */}
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-300">Name on Card</label>
                <input
                  type="text"
                  value={cardName}
                  onChange={(e) => setCardName(e.target.value)}
                  placeholder="e.g. Alex Johnson"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-300">Card Number</label>
                <div className="relative">
                  <input
                    type="text"
                    value={cardNumber}
                    onChange={handleCardNumberChange}
                    placeholder="4242 4242 4242 4242"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-3.5 pr-10 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 font-mono"
                  />
                  <CreditCard className="absolute right-3 top-3 h-4 w-4 text-slate-500" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-300">Expiry Date</label>
                  <input
                    type="text"
                    value={expiry}
                    onChange={handleExpiryChange}
                    placeholder="MM/YY"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 font-mono text-center"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-300">CVC / CVV</label>
                  <input
                    type="password"
                    maxLength={4}
                    value={cvc}
                    onChange={(e) => setCvc(e.target.value.replace(/\D/g, ''))}
                    placeholder="123"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 font-mono text-center"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-300">ZIP / Postal Code</label>
                  <input
                    type="text"
                    value={zip}
                    onChange={(e) => setZip(e.target.value)}
                    placeholder="90210"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-300">Country</label>
                  <select
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="United States">United States</option>
                    <option value="Canada">Canada</option>
                    <option value="United Kingdom">United Kingdom</option>
                    <option value="Australia">Australia</option>
                    <option value="India">India</option>
                    <option value="Germany">Germany</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Pay Button */}
            <button
              type="submit"
              disabled={isProcessing}
              className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-emerald-500 via-indigo-600 to-purple-600 hover:from-emerald-400 hover:to-purple-500 text-white font-extrabold text-sm shadow-xl flex items-center justify-center gap-2 transition-all transform active:scale-95 disabled:opacity-75 cursor-pointer"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  <span>Verifying Payment via Gateway...</span>
                </>
              ) : (
                <>
                  <Lock className="h-4 w-4 text-emerald-300" />
                  <span>Pay {planPrice} & Activate KeyFlow Pro</span>
                </>
              )}
            </button>

            <p className="text-center text-[11px] text-slate-500">
              By subscribing, you agree to our Terms of Service. You will be billed {planPrice} every {planPeriod} until canceled.
            </p>
          </form>
        )}

        {/* --- STEP 3: PAYMENT SUCCESS & RECEIPT --- */}
        {step === 'receipt' && lastReceipt && (
          <div className="p-8 text-center space-y-6 animate-fade-in max-h-[90vh] overflow-y-auto">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-400 ring-8 ring-emerald-500/10">
              <Check className="h-8 w-8 animate-bounce" />
            </div>

            <div className="space-y-1">
              <h2 className="text-2xl font-extrabold text-white">Payment Successful!</h2>
              <p className="text-slate-300 text-sm">
                Your KeyFlow AI Pro membership is now active.
              </p>
            </div>

            {/* Receipt Summary Card */}
            <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-5 space-y-3 text-left max-w-md mx-auto">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <span className="text-xs font-bold text-slate-400 flex items-center gap-1.5">
                  <Receipt className="h-4 w-4 text-indigo-400" />
                  <span>Transaction Receipt</span>
                </span>
                <span className="text-xs font-mono text-indigo-300">{lastReceipt.id}</span>
              </div>

              <div className="space-y-1.5 text-xs text-slate-300">
                <div className="flex justify-between">
                  <span className="text-slate-400">Amount Paid:</span>
                  <span className="font-bold text-white">{lastReceipt.amount}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Payment Method:</span>
                  <span className="font-mono text-slate-200">Visa ending in •••• {lastReceipt.cardLast4}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Billing Period:</span>
                  <span className="font-medium text-slate-200">1 {lastReceipt.cycle} (Auto-renews {lastReceipt.nextBillingDate})</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Status:</span>
                  <span className="font-bold text-emerald-400">Active & Verified</span>
                </div>
              </div>
            </div>

            <div className="pt-2 flex flex-col sm:flex-row gap-3 justify-center">
              <button
                onClick={onClose}
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold text-sm shadow-lg hover:from-indigo-500 hover:to-purple-500 transition-all cursor-pointer"
              >
                Start Learning with Unlimited Pro
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
