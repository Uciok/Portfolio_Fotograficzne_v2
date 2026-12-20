import { createRouter, createWebHistory } from "vue-router";
import Home from "../views/Home.vue";
import { auth } from "../firebase/config";
import { authReady } from "../composables/useAuth";

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: "/",
      name: "home",
      component: Home,
    },
    {
      path: "/portfolio",
      name: "portfolio",
      component: () => import("../views/Portfolio.vue"),
    },
    {
      path: "/about",
      name: "about",
      component: () => import("../views/About.vue"),
    },
    {
      path: "/services",
      name: "services",
      component: () => import("../views/Services.vue"),
    },
    {
      path: "/shop",
      name: "shop",
      component: () => import("../views/Shop.vue"),
    },
    {
      path: "/booking",
      name: "booking",
      component: () => import("../views/Booking.vue"),
    },
    {
      path: "/contact",
      name: "contact",
      component: () => import("../views/Contact.vue"),
    },
    {
      path: "/login",
      name: "login",
      component: () => import("../views/Login.vue"),
    },
    {
      path: "/dashboard",
      name: "dashboard",
      component: () => import("../views/Dashboard.vue"),
      meta: { requiresAuth: true },
    },
    {
      path: "/galleries",
      name: "galleries",
      component: () => import("../views/MyGalleries.vue"),
      meta: { requiresAuth: true },
    },
    {
      path: "/gallery/:id",
      name: "gallery",
      component: () => import("../views/Gallery.vue"),
      meta: { requiresAuth: true },
    },
    {
      path: "/my-purchases",
      name: "my-purchases",
      component: () => import("../views/MyPurchases.vue"),
      meta: { requiresAuth: true },
    },
    {
      path: "/profile",
      name: "profile",
      component: () => import("../views/Profile.vue"),
      meta: { requiresAuth: true },
    },
    {
      path: "/checkout",
      name: "Checkout",
      component: () => import("../views/Checkout.vue"),
      meta: { requiresAuth: true },
    },

    {
      path: "/payment/success",
      name: "PaymentSuccess",
      component: () => import("../views/PaymentSuccess.vue"),
      meta: {
        title: "Płatność zakończona",
        requiresAuth: true,
      },
    },
    {
      path: "/:pathMatch(.*)*",
      name: "NotFound",
      component: () => import("../views/NotFound.vue"),
    },
  ],
  scrollBehavior(to, from, savedPosition) {
    return { top: 0, behavior: "smooth" };
  },
});

// Wait for Firebase to restore the session before deciding, then send guests
// to the login page and bring them back afterwards
router.beforeEach(async (to) => {
  if (!to.meta.requiresAuth) return true;
  await authReady;
  if (auth.currentUser) return true;
  return { path: "/login", query: { redirect: to.fullPath } };
});

export default router;
