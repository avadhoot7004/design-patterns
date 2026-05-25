'use server';

import * as fs from 'fs';
import * as path from 'path';
import { Logger } from '../logger/Logger';
import { UserBuilder } from '../user/UserBuilder';
import { NotificationFactory, NotificationType } from '../notification/NotificationFactory';
import { ExternalUserApi } from '../adapter/ExternalUserApi';
import { UserApiAdapter } from '../adapter/UserApiAdapter';
import { GetUserProfileHandler } from '../decorator/GetUserProfileHandler';
import { AuthHandlerDecorator } from '../decorator/AuthHandlerDecorator';
import { ApiRequest, ApiResponse } from '../decorator/ApiHandler';

// Behavioral Patterns
import { PaymentProcessor } from '../strategy/PaymentProcessor';
import { CreditCardPayment } from '../strategy/CreditCardPayment';
import { PayPalPayment } from '../strategy/PayPalPayment';
import { EventSubject } from '../observer/EventSubject';
import { AuditLogSubscriber } from '../observer/AuditLogSubscriber';
import { EmailAlertSubscriber } from '../observer/EmailAlertSubscriber';

const logFilePath = path.resolve(process.cwd(), 'app.log');

/**
 * Triggers the Singleton Logger to record a custom message.
 */
export async function logMessage(message: string): Promise<void> {
  const logger = Logger.getInstance();
  logger.info(message);
}

/**
 * Reads and returns the contents of the app.log file.
 */
export async function getLogs(): Promise<string> {
  try {
    if (fs.existsSync(logFilePath)) {
      return fs.readFileSync(logFilePath, 'utf8');
    }
  } catch (error) {
    console.error('Failed to read log file', error);
  }
  return '';
}

/**
 * Clears the app.log file.
 */
export async function clearLogs(): Promise<void> {
  try {
    fs.writeFileSync(logFilePath, '', 'utf8');
    Logger.getInstance().info('Log file cleared via Web UI sandbox.');
  } catch (error) {
    console.error('Failed to clear log file', error);
  }
}

/**
 * Triggers the UserBuilder pattern to construct a User object.
 */
export async function buildUser(data: {
  id: string;
  username: string;
  email?: string;
  phoneNumber?: string;
  pushToken?: string;
  firstName?: string;
  lastName?: string;
}) {
  const logger = Logger.getInstance();
  logger.info(`WebUI [Builder]: Constructing user "${data.username}"...`);

  try {
    const builder = new UserBuilder(data.id, data.username);

    if (data.email) builder.setEmail(data.email);
    if (data.phoneNumber) builder.setPhoneNumber(data.phoneNumber);
    if (data.pushToken) builder.setPushToken(data.pushToken);
    if (data.firstName) builder.setFirstName(data.firstName);
    if (data.lastName) builder.setLastName(data.lastName);

    const user = builder.build();
    logger.info(`WebUI [Builder]: Successfully built user ID: ${user.id}, Display Name: "${user.getDisplayName()}"`);

    return {
      success: true,
      user: {
        id: user.id,
        username: user.username,
        displayName: user.getDisplayName(),
        email: user.email || null,
        phoneNumber: user.phoneNumber || null,
        pushToken: user.pushToken || null,
        firstName: user.firstName || null,
        lastName: user.lastName || null,
      },
    };
  } catch (err) {
    const errorMsg = (err as Error).message;
    logger.info(`ERROR: WebUI [Builder]: Failed to build user: ${errorMsg}`);
    return { success: false, error: errorMsg };
  }
}

/**
 * Triggers the Notification Factory to instantiate a channel and send a message.
 */
export async function triggerNotification(
  type: NotificationType,
  recipient: string,
  message: string
) {
  const logger = Logger.getInstance();
  logger.info(`WebUI [Factory]: Requesting notification sender for type "${type}"...`);

  try {
    const notifier = NotificationFactory.createNotification(type);
    notifier.send(recipient, message);
    return { success: true };
  } catch (err) {
    const errorMsg = (err as Error).message;
    logger.info(`ERROR: WebUI [Factory]: Failed to send notification: ${errorMsg}`);
    return { success: false, error: errorMsg };
  }
}

/**
 * Runs an API request through the Decorator-wrapped Adapter and core request handler.
 */
export async function runApiRequest(pathName: string, authHeader: string): Promise<ApiResponse> {
  const logger = Logger.getInstance();
  logger.info(`WebUI [Decorator+Adapter]: Initiating mock API Request to "${pathName}"...`);

  try {
    const legacyApi = new ExternalUserApi();
    const adaptedProvider = new UserApiAdapter(legacyApi);
    const coreHandler = new GetUserProfileHandler(adaptedProvider);
    const securedHandler = new AuthHandlerDecorator(coreHandler);

    const request: ApiRequest = {
      method: 'GET',
      path: pathName,
      headers: authHeader ? { authorization: authHeader } : {},
    };

    const response = await securedHandler.handleRequest(request);
    logger.info(`WebUI [Decorator+Adapter]: Request complete. Status: ${response.statusCode}`);
    return response;
  } catch (err) {
    const errorMsg = (err as Error).message;
    logger.info(`ERROR: WebUI [Decorator+Adapter]: Request failed: ${errorMsg}`);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'Server Error', message: errorMsg }),
    };
  }
}

/**
 * Coordinates checkout using Strategy Pattern and notifies listeners via Observer Pattern.
 */
export async function executeCheckout(data: {
  amount: number;
  paymentMethod: 'card' | 'paypal';
  cardDetails?: { cardNumber: string; cardHolder: string };
  paypalDetails?: { email: string };
  subscribers: { auditLog: boolean; emailAlert: boolean };
  emailRecipient?: string;
}) {
  const logger = Logger.getInstance();
  logger.info(`WebUI [Strategy+Observer]: Initiating checkout transaction for $${data.amount}...`);

  try {
    // 1. Setup Event Subject
    const eventSubject = new EventSubject();

    // 2. Register active Observers
    if (data.subscribers.auditLog) {
      eventSubject.subscribe('payment_success', new AuditLogSubscriber());
    }
    if (data.subscribers.emailAlert && data.emailRecipient) {
      eventSubject.subscribe('payment_success', new EmailAlertSubscriber(data.emailRecipient));
    }

    // 3. Resolve Payment Strategy
    let strategy;
    if (data.paymentMethod === 'card' && data.cardDetails) {
      strategy = new CreditCardPayment(data.cardDetails.cardNumber, data.cardDetails.cardHolder);
    } else if (data.paymentMethod === 'paypal' && data.paypalDetails) {
      strategy = new PayPalPayment(data.paypalDetails.email);
    } else {
      throw new Error('Invalid payment method or missing credential parameters.');
    }

    // 4. Process payment via Context
    const processor = new PaymentProcessor(strategy);
    const result = processor.process(data.amount);

    // 5. Notify Observers of successful payment
    if (result.success) {
      eventSubject.notify('payment_success', {
        transactionId: result.transactionId,
        details: result.details,
        amount: data.amount,
      });
    }

    return {
      success: true,
      receipt: result,
    };
  } catch (err) {
    const errorMsg = (err as Error).message;
    logger.info(`ERROR: WebUI [Strategy+Observer]: Checkout execution aborted: ${errorMsg}`);
    return {
      success: false,
      error: errorMsg,
    };
  }
}
