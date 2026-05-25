import { ApiHandler, ApiRequest, ApiResponse } from './ApiHandler';
import { UserProvider } from '../adapter/UserProvider';
import { Logger } from '../logger/Logger';

export class GetUserProfileHandler implements ApiHandler {
  private userProvider: UserProvider;
  private logger = Logger.getInstance();

  constructor(userProvider: UserProvider) {
    this.userProvider = userProvider;
  }

  /**
   * Core request handling logic: Retrieves the user and formats the API response.
   */
  public async handleRequest(request: ApiRequest): Promise<ApiResponse> {
    this.logger.info(`GetUserProfileHandler: Processing request for path "${request.path}"`);

    // Extract ID from path. Example path: "/api/users/u-999" -> "u-999"
    const pathParts = request.path.split('/');
    const userId = pathParts[pathParts.length - 1];

    if (!userId) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: 'Bad Request: Missing User ID in path.' }),
      };
    }

    try {
      const user = await this.userProvider.fetchUser(userId);
      return {
        statusCode: 200,
        body: JSON.stringify({
          message: 'User found',
          data: {
            id: user.id,
            username: user.username,
            displayName: user.getDisplayName(),
            email: user.email || null,
            phoneNumber: user.phoneNumber || null,
          },
        }),
      };
    } catch (error) {
      const errorMsg = (error as Error).message;
      this.logger.info(`ERROR: GetUserProfileHandler: Failed to retrieve user: ${errorMsg}`);
      
      return {
        statusCode: 404,
        body: JSON.stringify({ error: `Not Found: ${errorMsg}` }),
      };
    }
  }
}
