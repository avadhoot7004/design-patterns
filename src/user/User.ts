export interface UserProperties {
  id: string;
  username: string;
  email?: string;
  phoneNumber?: string;
  pushToken?: string;
  firstName?: string;
  lastName?: string;
}

export class User {
  public readonly id: string;
  public readonly username: string;
  public readonly email?: string;
  public readonly phoneNumber?: string;
  public readonly pushToken?: string;
  public readonly firstName?: string;
  public readonly lastName?: string;

  constructor(properties: UserProperties) {
    this.id = properties.id;
    this.username = properties.username;
    this.email = properties.email;
    this.phoneNumber = properties.phoneNumber;
    this.pushToken = properties.pushToken;
    this.firstName = properties.firstName;
    this.lastName = properties.lastName;
  }

  public getDisplayName(): string {
    if (this.firstName && this.lastName) {
      return `${this.firstName} ${this.lastName}`;
    }
    return this.firstName || this.lastName || this.username;
  }
}
