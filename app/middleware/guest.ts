export default defineNuxtRouteMiddleware(async () => {
  const { isLoggedIn } = await useAuth();

  if (isLoggedIn.value) {
    return navigateTo("/dashboard");
  }
});
