# Design Patterns Interactive Sandbox

An interactive TypeScript and Next.js App Router application demonstrating **Creational**, **Structural**, and **Behavioral** design patterns working together in a unified web-based playground.

---

## 🎨 Implemented Design Patterns

### 1. Creational Patterns
* **Singleton (`Logger.ts`)**:
  Restricts instantiation of the logger to a single global instance. It formats statements with ISO timestamps under the `[INFO]` level, outputting to the console and appending logs to a persistent file (`app.log`) on the server.
* **Builder (`UserBuilder.ts`)**:
  Supports step-by-step construction of complex `User` profiles. Identifiers (`id` and `username`) are mandatory, while additional parameters (`email`, `phoneNumber`, etc.) are configured incrementally using fluent method chaining.
* **Factory Method (`NotificationFactory.ts`)**:
  Centralizes the creation of message delivery clients. Decouples call-sites from concrete instances by requesting type codes (e.g. `'email'`) and returning objects conforming to the unified `Notification` interface.

### 2. Structural Patterns
* **Adapter (`UserApiAdapter.ts`)**:
  Adapts the incompatible schema returned by a mock legacy REST interface (`ExternalUserApi`) into our clean domain `User` model, parsing internal string IDs to legacy numeric identifiers.
* **Decorator (`AuthHandlerDecorator.ts`)**:
  Dynamically wraps target handler actions (`GetUserProfileHandler`) to enforce authentication headers. Blocks requests and logs rejections prior to execution without altering core class logic.

### 3. Behavioral Patterns
* **Strategy (`PaymentProcessor.ts`)**:
  Encapsulates payment algorithms dynamically. The context processor delegates transaction logic to independent strategies (`CreditCardPayment` and `PayPalPayment`) based on customer preference.
* **Observer (`EventSubject.ts`)**:
  Allows observers to subscribe to system event publications. Upon successful checkout processes, the `EventSubject` notifies registered listeners (an `AuditLogSubscriber` and an `EmailAlertSubscriber`) to record transactions and dispatch invoices.

---

## 🏗️ Folder Structure

```text
creational_patterns/
├── src/
│   ├── app/                    # Next.js Application Router
│   │   ├── actions.ts          # Server Actions coordinating pattern executions
│   │   ├── page.tsx            # Main UI Dashboard
│   │   ├── page.module.css     # Glassmorphic Theme Layout Stylesheet
│   │   └── layout.tsx          # Root Layout & Metadata Configuration
│   ├── logger/
│   │   └── Logger.ts           # Singleton Logger
│   ├── user/
│   │   ├── User.ts             # Domain Class
│   │   └── UserBuilder.ts      # User Builder
│   ├── notification/
│   │   ├── Notification.ts     # Interface
│   │   ├── EmailNotification.ts# Concrete sender
│   │   └── NotificationFactory.ts# Factory Class
│   ├── adapter/
│   │   ├── ExternalUserApi.ts  # Legacy Adaptee Mock
│   │   ├── UserProvider.ts     # Adapter Target Interface
│   │   └── UserApiAdapter.ts   # Adapter Class
│   ├── decorator/
│   │   ├── ApiHandler.ts       # Handler Component Interface
│   │   ├── GetUserProfileHandler.ts # Concrete Component
│   │   └── AuthHandlerDecorator.ts # Auth Decorator Wrapper
│   └── strategy/
│       ├── PaymentStrategy.ts  # Strategy Interface
│       ├── CreditCardPayment.ts# Strategy implementation
│       ├── PayPalPayment.ts    # Strategy implementation
│       └── PaymentProcessor.ts # Context Class
├── app.log                     # Appended log file output (Created on run)
├── package.json
└── tsconfig.json
```

---

## 🚀 Getting Started

Ensure you have [Node.js](https://nodejs.org/) installed, then execute:

```bash
# 1. Install dependencies
npm install

# 2. Run the development server
npm run dev
```

Open **`http://localhost:3000`** in your browser to interact with the sandbox:
- **Tab 1: Singleton Logger**: Submit logs and watch them write to the console.
- **Tab 2: User Builder**: Enter user info and view built JSON outputs.
- **Tab 3: Notification Factory**: Instantiate and test sending email alerts.
- **Tab 4: Adapter & Decorator**: Send secure and unsecure profile API requests to watch the decorator check credentials and the adapter translate legacy API fields.
- **Tab 5: Strategy & Observer**: Process transactions through Credit Card or PayPal strategies and notify log and invoice subscribers upon payment success.
- **Real-Time Logs**: Watch the logs record all server-side actions in real-time in the scrolling console.
