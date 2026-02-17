export function registerCnpjRoutes(router, controller) {
  router.register("GET", "/", controller.lookup, { match: "prefix" });
}
