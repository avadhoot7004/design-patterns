import { ApiHandler, ApiRequest, ApiResponse } from './ApiHandler';
import { Logger } from '../logger/Logger';

export class AuthHandlerDecorator implements ApiHandler {
  private decoratedHandler: ApiHandler;
  private logger = Logger.getInstance();

  constructor(handler: ApiHandler) {
    this.decoratedHandler = handler;
  }

  /**
   * Extends the behavior of the wrapped handler by enforcing authentication checks.
   */
  public async handleRequest(request: ApiRequest): Promise<ApiResponse> {
    this.logger.info(`AuthHandlerDecorator: Intercepting request for ${request.path} to verify credentials...`);

    const authHeader = request.headers['authorization'];

    // Simulated Authentication token check
    const expectedToken = 'Bearer secret-auth-token-777';

    if (!authHeader || authHeader !== expectedToken) {
      const warningMsg = `AuthHandlerDecorator: Unauthorized access attempt to ${request.path}. Token missing or invalid.`;
      this.logger.info(`WARN: ${warningMsg}`);

      return {
        statusCode: 401,
        body: JSON.stringify({
          error: 'Unauthorized',
          message: 'Access denied: Authentication credentials are missing or invalid.',
        }),
      };
    }

    this.logger.info(`AuthHandlerDecorator: Authentication check passed! Delegating to the underlying handler.`);
    
    // Delegate to the wrapped component
    return this.decoratedHandler.handleRequest(request);
  }
}
