import compression from 'compression';
import express, {
  type ErrorRequestHandler,
  type Express,
  type RequestHandler,
  type Response,
  Router,
} from 'express';
import helmet from 'helmet';
import type { OrderUseCases } from './domain/ports/OrderUseCases';
import { errorHandler, notFoundHandler } from './infrastructure/http/errorHandler';
import { OrdersController } from './infrastructure/http/OrdersController';

export interface CreateAppOptions {
  readonly beforeOrders?: RequestHandler;
}

interface HealthPayload {
  status: 'ok';
  service: 'orders-api';
  timestamp: string;
}

export function createApp(
  useCases: OrderUseCases,
  options: CreateAppOptions = {},
): Express {
  const app = express();
  const controller = new OrdersController(useCases);
  const ordersRouter = Router();
  let routesRegistered = false;

  const registerOrderRoutes: RequestHandler = (_request, _response, next) => {
    if (routesRegistered) {
      next();
      return;
    }

    try {
      controller.register(ordersRouter);
      routesRegistered = true;
      next();
    } catch (error) {
      next(error);
    }
  };

  app.disable('x-powered-by');
  app.use(helmet());
  app.use(compression());
  app.use(express.json({ limit: '1mb', strict: true }));

  app.get('/health', (_request, response: Response<HealthPayload>) => {
    response.status(200).json({
      status: 'ok',
      service: 'orders-api',
      timestamp: new Date().toISOString(),
    });
  });

  if (options.beforeOrders) {
    app.use('/orders', options.beforeOrders);
  }

  app.use('/orders', registerOrderRoutes);
  app.use(ordersRouter);

  app.use(notFoundHandler);
  app.use(errorHandler as ErrorRequestHandler);

  return app;
}

export default createApp;