export function registerOrdersRoutes(router, controller) {
  router.register("GET", "/api/orders", controller.list);
  router.register("POST", "/api/orders", controller.create);
  router.register("PATCH", "/api/orders/", controller.patch, { match: "prefix" });
  router.register("DELETE", "/api/orders/", controller.remove, { match: "prefix" });
}
