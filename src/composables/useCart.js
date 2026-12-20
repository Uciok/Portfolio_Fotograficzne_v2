import { computed, ref, watch } from "vue";

// Shopping cart shared by the whole app and kept in localStorage under
// "cart", the key Checkout.vue reads. Survives page changes and reloads,
// and stays in step across open tabs.

const KEY = "cart";

const read = () => {
  try {
    const list = JSON.parse(localStorage.getItem(KEY) || "[]");
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
};

const items = ref(read());
const open = ref(false); // cart drawer

watch(
  items,
  (list) => {
    if (list.length) localStorage.setItem(KEY, JSON.stringify(list));
    else localStorage.removeItem(KEY);
  },
  { deep: true }
);

// Another tab changed the cart
window.addEventListener("storage", (e) => {
  if (e.key === KEY || e.key === null) items.value = read();
});

// Stripe needs absolute image URLs, the site uses root-relative ones.
const absolute = (src) => (src ? new URL(src, window.location.origin).href : "");

export function useCart() {
  const has = (id) => items.value.some((i) => i.id === id);

  const add = (product) => {
    if (has(product.id)) return false;
    items.value.push({
      id: product.id,
      title: product.title,
      price: product.price,
      image: absolute(product.image),
      category: product.category,
    });
    return true;
  };

  const remove = (id) => {
    items.value = items.value.filter((i) => i.id !== id);
  };

  const clear = () => {
    items.value = [];
  };

  const count = computed(() => items.value.length);
  const total = computed(() => items.value.reduce((sum, i) => sum + i.price, 0));

  return { items, open, has, add, remove, clear, count, total };
}
