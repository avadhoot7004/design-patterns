import { User, UserProperties } from './User';

export class UserBuilder {
  private properties: UserProperties;

  /**
   * Builder constructor takes the required fields.
   */
  constructor(id: string, username: string) {
    this.properties = {
      id,
      username,
    };
  }

  public setEmail(email: string): this {
    this.properties.email = email;
    return this;
  }

  public setPhoneNumber(phoneNumber: string): this {
    this.properties.phoneNumber = phoneNumber;
    return this;
  }

  public setPushToken(pushToken: string): this {
    this.properties.pushToken = pushToken;
    return this;
  }

  public setFirstName(firstName: string): this {
    this.properties.firstName = firstName;
    return this;
  }

  public setLastName(lastName: string): this {
    this.properties.lastName = lastName;
    return this;
  }

  /**
   * Finalizes construction and returns a read-only User object.
   */
  public build(): User {
    return new User(this.properties);
  }
}
