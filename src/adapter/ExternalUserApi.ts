import { Logger } from '../logger/Logger';

export interface ExternalUserResponse {
  ext_id: number;
  ext_username: string;
  ext_email_addr?: string;
  ext_phone?: string;
}

export class ExternalUserApi {
  private logger = Logger.getInstance();

  /**
   * Simulates fetching a user from a legacy REST API endpoint.
   * Expects a legacy numeric ID and returns an external schema.
   */
  public async fetchLegacyUser(id: number): Promise<ExternalUserResponse> {
    this.logger.info(`ExternalUserApi: Fetching raw legacy data for ID: ${id}`);
    
    // Simulate async network request delay
    await new Promise((resolve) => setTimeout(resolve, 50));

    // Simple mock database records
    if (id === 999) {
      return {
        ext_id: 999,
        ext_username: 'legacy_dave',
        ext_email_addr: 'dave@legacy-corp.com',
        ext_phone: '+14085551212',
      };
    }

    throw new Error(`Legacy user with ID ${id} not found.`);
  }
}
