// v-reveal: adds the `revealed` class once the element scrolls into view.
// Pair with .reveal-line > span markup (see style.css) for the headline rise.
const observer =
  typeof IntersectionObserver !== "undefined"
    ? new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              entry.target.classList.add("revealed");
              observer.unobserve(entry.target);
            }
          }
        },
        { rootMargin: "0px 0px -10% 0px" }
      )
    : null;

export const reveal = {
  mounted(el) {
    if (!observer) {
      el.classList.add("revealed");
      return;
    }
    observer.observe(el);
  },
  unmounted(el) {
    observer?.unobserve(el);
  },
};
