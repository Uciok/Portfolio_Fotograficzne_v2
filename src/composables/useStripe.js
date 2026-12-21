import { loadStripe } from "@stripe/stripe-js";
import { ref } from "vue";
import { httpsCallable } from "firebase/functions";
import { getAuth } from "firebase/auth";
import { functions } from "../firebase/config";

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY);

export function useStripe() {
  const loading = ref(false);
  const error = ref(null);

  async function createCheckoutSession(items, customerEmail) {
    loading.value = true;
    error.value = null;

    try {
      // Sprawdź czy user jest zalogowany
      const auth = getAuth();
      const user = auth.currentUser;

      if (!user) {
        throw new Error("Musisz być zalogowany");
      }

      const createCheckout = httpsCallable(functions, "createCheckoutSession");

      // Only product ids go to the server; it sets prices and redirect URLs.
      const result = await createCheckout({
        items: items.map((item) => item.id),
        customerEmail,
      });

      // Redirect do Stripe Checkout
      window.location.href = result.data.url;
    } catch (err) {
      error.value = err.message;
      throw err;
    } finally {
      loading.value = false;
    }
  }

  return {
    loading,
    error,
    createCheckoutSession,
  };
}
