import type { RouterConfig } from "@nuxt/schema";

export default {
  scrollBehavior(to, _from, savedPosition) {
    if (savedPosition) return savedPosition;
    if (to.hash) {
      const legalPage = to.path === "/terms" || to.path === "/policy";
      return {
        el: to.hash,
        top: legalPage ? 112 : 0,
        behavior: "smooth",
      };
    }
    return { top: 0 };
  },
} satisfies RouterConfig;
