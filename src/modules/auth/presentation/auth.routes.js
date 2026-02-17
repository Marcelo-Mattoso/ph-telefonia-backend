export function registerAuthRoutes(router, controller) {
  router.register("POST", "/api/auth/login", controller.login);
  router.register("GET", "/api/auth/me", controller.me);
}
