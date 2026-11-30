const RAZORPAY_KEY_ID = 'rzp_live_U2xwN7bE4AlHuO';

interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  image?: string;
  order_id?: string;
  handler: (response: any) => void;
  prefill: {
    name?: string;
    email?: string;
    contact?: string;
  };
  theme: {
    color: string;
  };
  modal?: {
    ondismiss?: () => void;
  };
}

declare global {
  interface Window {
    Razorpay: new (options: RazorpayOptions) => any;
  }
}

/* The checkout SDK is fetched on demand (and warmed up once the page is idle) so it never blocks the first paint. */
let sdkPromise: Promise<void> | null = null;
export const loadRazorpay = (): Promise<void> => {
  if (typeof window === 'undefined' || window.Razorpay) return Promise.resolve();
  if (!sdkPromise) {
    sdkPromise = new Promise<void>((resolve, reject) => {
      const s = document.createElement('script');
      s.src = 'https://checkout.razorpay.com/v1/checkout.js';
      s.async = true;
      s.onload = () => resolve();
      s.onerror = () => { sdkPromise = null; s.remove(); reject(new Error('SDK_NOT_LOADED')); };
      document.head.appendChild(s);
    });
  }
  return sdkPromise;
};

if (typeof window !== 'undefined') {
  const warm = () => ((window as any).requestIdleCallback || setTimeout)(() => loadRazorpay().catch(() => {}), { timeout: 4000 });
  if (document.readyState === 'complete') warm(); else window.addEventListener('load', warm, { once: true });
}

export const openRazorpayCheckout = async ({
  amount,
  courseIds,
  userPhone,
  userEmail,
  onSuccess,
  onCancel,
  onError
}: {
  amount: number;
  courseIds: string[];
  userPhone: string;
  userEmail: string;
  onSuccess: (paymentId: string) => void;
  onCancel?: () => void;
  onError: (error: any) => void;
}) => {
  try { await loadRazorpay(); } catch { /* handled below */ }
  if (!window.Razorpay) {
    alert('Razorpay SDK failed to load. Please check your internet connection.');
    onError('SDK_NOT_LOADED');
    return;
  }

  try {
    const options: RazorpayOptions = {
      key: RAZORPAY_KEY_ID,
      amount: Math.round(amount * 100), // Razorpay expects paise
      currency: "INR",
      name: "Avada Design",
      description: `${courseIds.length} Course${courseIds.length > 1 ? 's' : ''} — All Access Bundle`,
      handler: function (response: any) {
        onSuccess(response.razorpay_payment_id);
      },
      prefill: {
        email: userEmail,
        contact: userPhone
      },
      theme: {
        color: "#2563eb"
      },
      modal: {
        ondismiss: function () {
          if (onCancel) onCancel();
        }
      }
    };

    const rzp1 = new window.Razorpay(options);
    rzp1.open();
  } catch (error) {
    console.error("Razorpay Integration Error:", error);
    onError(error);
  }
};
