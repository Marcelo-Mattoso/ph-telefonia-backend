import { env } from "./config/env.js";
import { Router } from "./shared/http/router.js";
import { createHttpServer } from "./shared/http/httpServer.js";

import { InMemorySessionRepository } from "./modules/auth/infrastructure/repositories/InMemorySessionRepository.js";
import { TokenService } from "./modules/auth/infrastructure/security/TokenService.js";
import { LoginUseCase } from "./modules/auth/application/LoginUseCase.js";
import { MeUseCase } from "./modules/auth/application/MeUseCase.js";
import { AuthController } from "./modules/auth/presentation/AuthController.js";
import { registerAuthRoutes } from "./modules/auth/presentation/auth.routes.js";

import { OrdersJsonRepository } from "./modules/orders/infrastructure/OrdersJsonRepository.js";
import { ListOrdersUseCase } from "./modules/orders/application/ListOrdersUseCase.js";
import { CreateOrderUseCase } from "./modules/orders/application/CreateOrderUseCase.js";
import { CnpjValidationService } from "./modules/orders/application/CnpjValidationService.js";
import { OrdersController } from "./modules/orders/presentation/OrdersController.js";
import { registerOrdersRoutes } from "./modules/orders/presentation/orders.routes.js";

import { OpenCnpjGateway } from "./modules/cnpj/infrastructure/OpenCnpjGateway.js";
import { requireAuth } from "./shared/http/requireAuth.js";

import { PatchOrderUseCase } from "./modules/orders/application/PatchOrderUseCase.js";
import { DeleteOrderUseCase } from "./modules/orders/application/DeleteOrderUseCase.js";


const router = new Router();

const sessionRepo = new InMemorySessionRepository();
const tokenService = new TokenService();

const loginUseCase = new LoginUseCase({ sessionRepo, tokenService });
const meUseCase = new MeUseCase({ sessionRepo });

const authController = new AuthController({ loginUseCase, meUseCase });
registerAuthRoutes(router, authController);

const ordersRepo = new OrdersJsonRepository();
const openCnpjGateway = new OpenCnpjGateway();

const cnpjValidator = new CnpjValidationService({
  ordersRepo,
  openCnpjGateway
});

const listOrdersUseCase = new ListOrdersUseCase({ ordersRepo });
const createOrderUseCase = new CreateOrderUseCase({ ordersRepo, cnpjValidator });
const patchOrderUseCase = new PatchOrderUseCase({ ordersRepo });
const deleteOrderUseCase = new DeleteOrderUseCase({ ordersRepo });

const ordersController = new OrdersController({
  listOrdersUseCase,
  createOrderUseCase,
  patchOrderUseCase,
  deleteOrderUseCase
});

registerOrdersRoutes(router, {
  list: requireAuth(sessionRepo, ordersController.list),
  create: requireAuth(sessionRepo, ordersController.create),
  patch: requireAuth(sessionRepo, ordersController.patch),
  remove: requireAuth(sessionRepo, ordersController.remove)
});

createHttpServer({
  router,
  port: env.port,
  allowedOrigin: env.allowedOrigin
});
