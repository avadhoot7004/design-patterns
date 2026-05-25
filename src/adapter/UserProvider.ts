import { User } from '../user/User';

export interface UserProvider {
  /**
   * Fetches a User in our internal domain format.
   * Unified interface for all user data retrieval sources.
   */
  fetchUser(userId: string): Promise<User>;
}
