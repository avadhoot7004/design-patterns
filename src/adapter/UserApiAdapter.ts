import { UserProvider } from './UserProvider';
import { ExternalUserApi } from './ExternalUserApi';
import { User } from '../user/User';
import { UserBuilder } from '../user/UserBuilder';
import { Logger } from '../logger/Logger';

export class UserApiAdapter implements UserProvider {
  private legacyApi: ExternalUserApi;
  private logger = Logger.getInstance();

  constructor(legacyApi: ExternalUserApi) {
    this.legacyApi = legacyApi;
  }

  /**
   * Adapts the incompatible ExternalUserApi call to the UserProvider contract.
   */
  public async fetchUser(userId: string): Promise<User> {
    this.logger.info(`UserApiAdapter: Translating internal ID "${userId}" to legacy format`);

    // Extract the numeric portion of the ID. Example: "u-999" -> 999
    const numericId = parseInt(userId.replace(/\D/g, ''), 10);

    if (isNaN(numericId)) {
      const errorMsg = `UserApiAdapter: Invalid user ID format "${userId}". Cannot parse to integer.`;
      this.logger.info(`ERROR: ${errorMsg}`);
      throw new Error(errorMsg);
    }

    // Call the legacy API
    const legacyResponse = await this.legacyApi.fetchLegacyUser(numericId);

    this.logger.info(`UserApiAdapter: Successfully retrieved legacy user. Adapting properties...`);

    // Map legacy schema to our clean User domain model using UserBuilder
    const user = new UserBuilder(`u-${legacyResponse.ext_id}`, legacyResponse.ext_username)
      .setEmail(legacyResponse.ext_email_addr || '')
      .setPhoneNumber(legacyResponse.ext_phone || '')
      // We can also infer or fetch other fields if necessary
      .build();

    return user;
  }
}
