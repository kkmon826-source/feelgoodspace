export function useSiteNavigation() {
  const route = useRoute();
  const mobileOpen = useState("mobile-nav-open", () => false);

  async function goToSection(hash: string) {
    mobileOpen.value = false;

    if (route.path === "/") {
      const target = document.querySelector(hash);
      if (!target) return;
      target.scrollIntoView({ behavior: "smooth", block: "start" });
      history.replaceState({ ...history.state }, "", hash);
      return;
    }

    await navigateTo({ path: "/", hash });
    await nextTick();
    document.querySelector(hash)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  async function goHome() {
    mobileOpen.value = false;

    if (route.path === "/") {
      await goToSection("#top");
      return;
    }

    await navigateTo("/");
  }

  return { mobileOpen, goToSection, goHome };
}

export function useUploadRequest() {
  return useState("upload-request", () => 0);
}
