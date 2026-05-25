'use client';

import React, { useState, useEffect, useRef } from 'react';
import styles from './page.module.css';
import {
  logMessage,
  getLogs,
  clearLogs,
  buildUser,
  triggerNotification,
  runApiRequest,
  executeCheckout,
} from './actions';

type Tab = 'logger' | 'builder' | 'factory' | 'adapter_decorator' | 'strategy_observer';

export default function Home() {
  const [activeTab, setActiveTab] = useState<Tab>('logger');
  const [logs, setLogs] = useState<string[]>([]);
  const terminalRef = useRef<HTMLDivElement>(null);

  // --- Logger Tab States ---
  const [logLevel, setLogLevel] = useState<'INFO' | 'WARN' | 'ERROR'>('INFO');
  const [customLogMsg, setCustomLogMsg] = useState('This is a test log message from the Web UI.');

  // --- Builder Tab States ---
  const [userId, setUserId] = useState('u-101');
  const [username, setUsername] = useState('super_coder');
  const [email, setEmail] = useState('coder@example.com');
  const [phoneNumber, setPhoneNumber] = useState('+14155552671');
  const [pushToken, setPushToken] = useState('fcm-token-xyz-987');
  const [firstName, setFirstName] = useState('Dev');
  const [lastName, setLastName] = useState('User');
  const [builtUserJson, setBuiltUserJson] = useState<any>(null);

  // --- Factory Tab States ---
  const [notifChannel, setNotifChannel] = useState<'email'>('email');
  const [notifRecipient, setNotifRecipient] = useState('coder@example.com');
  const [notifMessage, setNotifMessage] = useState('Your design pattern build has compiled successfully!');

  // --- Adapter/Decorator Tab States ---
  const [apiPath, setApiPath] = useState('/api/users/u-999');
  const [apiToken, setApiToken] = useState('Bearer secret-auth-token-777');
  const [apiResponse, setApiResponse] = useState<any>(null);
  const [apiActiveNode, setApiActiveNode] = useState<string | null>(null);

  // --- Strategy/Observer Tab States ---
  const [checkoutAmount, setCheckoutAmount] = useState('99.50');
  const [checkoutMethod, setCheckoutMethod] = useState<'card' | 'paypal'>('card');
  const [cardNumber, setCardNumber] = useState('1234567812345678');
  const [cardHolder, setCardHolder] = useState('Jane Doe');
  const [paypalEmail, setPaypalEmail] = useState('jane@paypal.com');
  const [subAuditLog, setSubAuditLog] = useState(true);
  const [subEmailAlert, setSubEmailAlert] = useState(true);
  const [emailRecipient, setEmailRecipient] = useState('jane@alert.com');
  const [checkoutResult, setCheckoutResult] = useState<any>(null);
  const [activeBehavioralNode, setActiveBehavioralNode] = useState<string | null>(null);

  // --- Poll logs every 1.5 seconds ---
  const fetchLogs = async () => {
    const rawLogs = await getLogs();
    const splitLines = rawLogs ? rawLogs.trim().split('\n').filter(Boolean) : [];
    setLogs(prevLogs => {
      // Check if logs are identical to avoid unnecessary state updates and scroll triggers
      if (prevLogs.length === splitLines.length && prevLogs.every((val, idx) => val === splitLines[idx])) {
        return prevLogs;
      }
      return splitLines;
    });
  };

  useEffect(() => {
    fetchLogs();
    const interval = setInterval(fetchLogs, 1500);
    return () => clearInterval(interval);
  }, []);

  // --- Auto-scroll to bottom of terminal logs ---
  useEffect(() => {
    const container = terminalRef.current;
    if (container) {
      // Check if the user is close to the bottom (within 100px) before auto-scrolling
      const threshold = 100;
      const isNearBottom =
        container.scrollHeight - container.scrollTop - container.clientHeight < threshold;

      // Force scroll if the container is currently empty or has just been loaded
      const isFirstLoad = container.scrollTop === 0 && container.scrollHeight > 0;

      if (isNearBottom || isFirstLoad) {
        container.scrollTo({
          top: container.scrollHeight,
          behavior: 'smooth',
        });
      }
    }
  }, [logs]);

  // --- Handlers ---
  const handleWriteLog = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customLogMsg.trim()) return;
    await logMessage(customLogMsg);
    setCustomLogMsg('');
    await fetchLogs();
  };

  const handleClearLogs = async () => {
    await clearLogs();
    setLogs([]);
  };

  const handleBuildUser = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = await buildUser({
      id: userId,
      username,
      email: email || undefined,
      phoneNumber: phoneNumber || undefined,
      pushToken: pushToken || undefined,
      firstName: firstName || undefined,
      lastName: lastName || undefined,
    });
    if (result.success) {
      setBuiltUserJson(result.user);
    } else {
      setBuiltUserJson({ error: result.error });
    }
    await fetchLogs();
  };

  const handleSendNotification = async (e: React.FormEvent) => {
    e.preventDefault();
    await triggerNotification(notifChannel, notifRecipient, notifMessage);
    await fetchLogs();
  };

  const handleSendApiRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setApiResponse(null);

    // Animate flow sequence
    setApiActiveNode('decorator');
    await new Promise(r => setTimeout(r, 600));

    if (!apiToken.includes('Bearer secret-auth-token-777')) {
      // Rejects at decorator
      const res = await runApiRequest(apiPath, apiToken);
      setApiResponse(res);
      setApiActiveNode('decorator_fail');
      await fetchLogs();
      return;
    }

    setApiActiveNode('handler');
    await new Promise(r => setTimeout(r, 500));
    setApiActiveNode('adapter');
    await new Promise(r => setTimeout(r, 500));
    setApiActiveNode('legacy');
    await new Promise(r => setTimeout(r, 500));

    const res = await runApiRequest(apiPath, apiToken);
    setApiResponse(res);
    setApiActiveNode('success');
    await fetchLogs();
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setCheckoutResult(null);

    // Animate flow sequence
    setActiveBehavioralNode('processor');
    await new Promise(r => setTimeout(r, 500));
    setActiveBehavioralNode('strategy');
    await new Promise(r => setTimeout(r, 500));

    const res = await executeCheckout({
      amount: parseFloat(checkoutAmount),
      paymentMethod: checkoutMethod,
      cardDetails: checkoutMethod === 'card' ? { cardNumber, cardHolder } : undefined,
      paypalDetails: checkoutMethod === 'paypal' ? { email: paypalEmail } : undefined,
      subscribers: {
        auditLog: subAuditLog,
        emailAlert: subEmailAlert,
      },
      emailRecipient: subEmailAlert ? emailRecipient : undefined,
    });

    setCheckoutResult(res);

    if (res.success) {
      setActiveBehavioralNode('subject');
      await new Promise(r => setTimeout(r, 500));
      setActiveBehavioralNode('observers');
    } else {
      setActiveBehavioralNode('fail');
    }

    await fetchLogs();
  };

  // Helper to parse line highlights
  const renderLogLine = (line: string, index: number) => {
    const regex = /^\[(.*?)\]\s+\[(.*?)\]\s+(.*)$/;
    const match = line.match(regex);

    if (match) {
      const [, timestamp, level, text] = match;
      let levelClass = styles.logLevelInfo;
      let levelText = `[${level}]`;

      if (text.startsWith('WARN:')) {
        levelClass = styles.logLevelWarn;
        levelText = '[WARN]';
      } else if (text.startsWith('ERROR:')) {
        levelClass = styles.logLevelError;
        levelText = '[ERROR]';
      }

      const cleanText = text.replace(/^(WARN:|ERROR:)\s*/, '');

      return (
        <div key={index} className={styles.logLine}>
          <span className={styles.logTimestamp}>[{timestamp}] </span>
          <span className={levelClass}>{levelText} </span>
          <span className={styles.logText}>{cleanText}</span>
        </div>
      );
    }

    return <div key={index} className={styles.logLine}>{line}</div>;
  };

  return (
    <div className={styles.container}>
      {/* Header Area */}
      <header className={styles.header}>
        <div className={styles.titleArea}>
          <h1>Design Patterns Sandbox</h1>
          <div className={styles.subtitle}>
            Interactive Creational & Structural Patterns Playground
          </div>
        </div>
      </header>

      {/* Main Body */}
      <main className={styles.main}>
        {/* Left Side: Playground Controller */}
        <section className={styles.card}>
          <nav className={styles.tabNavigation}>
            <button
              className={`${styles.tabBtn} ${activeTab === 'logger' ? styles.tabBtnActive : ''}`}
              onClick={() => setActiveTab('logger')}
            >
              1. Singleton Logger
            </button>
            <button
              className={`${styles.tabBtn} ${activeTab === 'builder' ? styles.tabBtnActive : ''}`}
              onClick={() => setActiveTab('builder')}
            >
              2. User Builder
            </button>
            <button
              className={`${styles.tabBtn} ${activeTab === 'factory' ? styles.tabBtnActive : ''}`}
              onClick={() => setActiveTab('factory')}
            >
              3. Notification Factory
            </button>
            <button
              className={`${styles.tabBtn} ${activeTab === 'adapter_decorator' ? styles.tabBtnActive : ''}`}
              onClick={() => setActiveTab('adapter_decorator')}
            >
              4. Adapter & Decorator
            </button>
            <button
              className={`${styles.tabBtn} ${activeTab === 'strategy_observer' ? styles.tabBtnActive : ''}`}
              onClick={() => setActiveTab('strategy_observer')}
            >
              5. Strategy & Observer
            </button>
          </nav>

          <hr style={{ border: '0', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', margin: '1.5rem 0' }} />

          {/* TAB CONTENT: LOGGER */}
          {activeTab === 'logger' && (
            <div className={styles.interactiveArea}>
              <div className={styles.patternDesc}>
                <strong>Pattern: Singleton (Creational)</strong>
                <p style={{ margin: '0.4rem 0 0' }}>
                  Restricts a class to a single object instance. Logs created here are written on the server to the console and to a persistent log file using the same instance.
                </p>
              </div>

              <form onSubmit={handleWriteLog} className={styles.form}>
                <div className={styles.formGroup}>
                  <label className={styles.label}>Custom Log Message (INFO level only)</label>
                  <input
                    type="text"
                    className={styles.input}
                    value={customLogMsg}
                    onChange={(e) => setCustomLogMsg(e.target.value)}
                    placeholder="Enter log message..."
                    required
                  />
                </div>

                <button type="submit" className={styles.btn}>
                  Write Log
                </button>
              </form>
            </div>
          )}

          {/* TAB CONTENT: BUILDER */}
          {activeTab === 'builder' && (
            <div className={styles.interactiveArea}>
              <div className={styles.patternDesc}>
                <strong>Pattern: Builder (Creational)</strong>
                <p style={{ margin: '0.4rem 0 0' }}>
                  Constructs complex User entities step-by-step. ID and Username are required, while fields below are optional and added incrementally.
                </p>
              </div>

              <form onSubmit={handleBuildUser} className={styles.form}>
                <div className={styles.formGroupRow}>
                  <div className={styles.formGroup}>
                    <label className={styles.label}>User ID (Required)</label>
                    <input
                      type="text"
                      className={styles.input}
                      value={userId}
                      onChange={(e) => setUserId(e.target.value)}
                      required
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label className={styles.label}>Username (Required)</label>
                    <input
                      type="text"
                      className={styles.input}
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className={styles.formGroupRow}>
                  <div className={styles.formGroup}>
                    <label className={styles.label}>First Name</label>
                    <input
                      type="text"
                      className={styles.input}
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      placeholder="Optional"
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label className={styles.label}>Last Name</label>
                    <input
                      type="text"
                      className={styles.input}
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      placeholder="Optional"
                    />
                  </div>
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.label}>Email Address</label>
                  <input
                    type="email"
                    className={styles.input}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Optional"
                  />
                </div>

                <div className={styles.formGroupRow}>
                  <div className={styles.formGroup}>
                    <label className={styles.label}>Phone Number</label>
                    <input
                      type="text"
                      className={styles.input}
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      placeholder="Optional"
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label className={styles.label}>Push FCM Token</label>
                    <input
                      type="text"
                      className={styles.input}
                      value={pushToken}
                      onChange={(e) => setPushToken(e.target.value)}
                      placeholder="Optional"
                    />
                  </div>
                </div>

                <button type="submit" className={styles.btn}>
                  Build User Instance
                </button>
              </form>

              {builtUserJson && (
                <div style={{ marginTop: '0.5rem' }}>
                  <div className={styles.outputTitle}>Built User Product Output</div>
                  <pre className={styles.outputBox}>
                    {JSON.stringify(builtUserJson, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          )}

          {/* TAB CONTENT: FACTORY */}
          {activeTab === 'factory' && (
            <div className={styles.interactiveArea}>
              <div className={styles.patternDesc}>
                <strong>Pattern: Factory Method (Creational)</strong>
                <p style={{ margin: '0.4rem 0 0' }}>
                  Instantiates Email notifications dynamically based on target channels without coupling calling code to concrete subclasses.
                </p>
              </div>

              <form onSubmit={handleSendNotification} className={styles.form}>
                <div className={styles.formGroup}>
                  <label className={styles.label}>Channel Type (Email only)</label>
                  <input
                    type="text"
                    className={styles.input}
                    value="Email Notification"
                    readOnly
                    disabled
                  />
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.label}>Recipient Address</label>
                  <input
                    type="text"
                    className={styles.input}
                    value={notifRecipient}
                    onChange={(e) => setNotifRecipient(e.target.value)}
                    required
                  />
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.label}>Notification Message</label>
                  <input
                    type="text"
                    className={styles.input}
                    value={notifMessage}
                    onChange={(e) => setNotifMessage(e.target.value)}
                    required
                  />
                </div>

                <button type="submit" className={styles.btn}>
                  Dispatch Notification via Factory
                </button>
              </form>
            </div>
          )}

          {/* TAB CONTENT: ADAPTER & DECORATOR */}
          {activeTab === 'adapter_decorator' && (
            <div className={styles.interactiveArea}>
              <div className={styles.patternDesc}>
                <strong>Patterns: Adapter & Decorator (Structural)</strong>
                <p style={{ margin: '0.4rem 0 0' }}>
                  <strong>Decorator</strong> checks credentials dynamically before delegating to the Handler. 
                  <strong>Adapter</strong> translates clean client queries to legacy REST API payloads and maps responses using <code>UserBuilder</code>.
                </p>
              </div>

              <form onSubmit={handleSendApiRequest} className={styles.form}>
                <div className={styles.formGroup}>
                  <label className={styles.label}>API Path endpoint</label>
                  <input
                    type="text"
                    className={styles.input}
                    value={apiPath}
                    onChange={(e) => setApiPath(e.target.value)}
                    placeholder="/api/users/u-999"
                    required
                  />
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.label}>Authorization Header</label>
                  <input
                    type="text"
                    className={styles.input}
                    value={apiToken}
                    onChange={(e) => setApiToken(e.target.value)}
                    placeholder="Bearer token..."
                  />
                  <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.4rem' }}>
                    <button
                      type="button"
                      className={`${styles.btn} ${styles.btnSecondary}`}
                      style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem', boxShadow: 'none' }}
                      onClick={() => setApiToken('Bearer secret-auth-token-777')}
                    >
                      Fill Valid Credentials
                    </button>
                    <button
                      type="button"
                      className={`${styles.btn} ${styles.btnSecondary}`}
                      style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem', boxShadow: 'none' }}
                      onClick={() => setApiToken('InvalidToken123')}
                    >
                      Fill Invalid Credentials
                    </button>
                  </div>
                </div>

                <button type="submit" className={styles.btn}>
                  Dispatch API Request
                </button>
              </form>

              {apiResponse && (
                <div>
                  <div className={styles.outputTitle}>HTTP Response Package</div>
                  <pre className={styles.outputBox} style={{ color: apiResponse.statusCode === 200 ? '#00f2fe' : '#f56565' }}>
                    {`HTTP/1.1 ${apiResponse.statusCode}\nContent-Type: application/json\n\n${JSON.stringify(JSON.parse(apiResponse.body), null, 2)}`}
                  </pre>
                </div>
              )}

              {/* Execution Flow Diagram */}
              <div className={styles.visualization}>
                <div className={styles.label} style={{ textAlign: 'center' }}>Live Execution Flow</div>
                <div className={styles.flowDiagram}>
                  <div className={`${styles.flowNode} ${apiActiveNode ? styles.flowNodeActive : ''}`}>
                    Incoming Request
                  </div>
                  <div className={styles.flowArrow}>↓</div>
                  
                  <div className={`${styles.flowNode} ${
                    apiActiveNode === 'decorator' ? styles.flowNodeActive :
                    apiActiveNode === 'decorator_fail' ? styles.flowNodeActive : ''
                  }`} style={{ borderColor: apiActiveNode === 'decorator_fail' ? '#f56565' : undefined }}>
                    AuthHandlerDecorator {apiActiveNode === 'decorator_fail' && '❌ Blocked (401)'}
                  </div>
                  <div className={styles.flowArrow}>↓</div>

                  <div className={`${styles.flowNode} ${apiActiveNode === 'handler' ? styles.flowNodeActive : ''}`}>
                    GetUserProfileHandler (Extracts ID)
                  </div>
                  <div className={styles.flowArrow}>↓</div>

                  <div className={`${styles.flowNode} ${apiActiveNode === 'adapter' ? styles.flowNodeActive : ''}`}>
                    UserApiAdapter (Maps IDs & schemas)
                  </div>
                  <div className={styles.flowArrow}>↓</div>

                  <div className={`${styles.flowNode} ${apiActiveNode === 'legacy' ? styles.flowNodeActive : ''}`}>
                    ExternalUserApi (Mock REST Endpoint)
                  </div>
                  <div className={styles.flowArrow}>↓</div>

                  <div className={`${styles.flowNode} ${apiActiveNode === 'success' ? styles.flowNodeActive : ''}`}>
                    UserBuilder (Outputs User domain object) ➔ 200 OK
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB CONTENT: STRATEGY & OBSERVER */}
          {activeTab === 'strategy_observer' && (
            <div className={styles.interactiveArea}>
              <div className={styles.patternDesc}>
                <strong>Patterns: Strategy & Observer (Behavioral)</strong>
                <p style={{ margin: '0.4rem 0 0' }}>
                  <strong>Strategy</strong> processes transactions via different strategies dynamically. 
                  <strong>Observer</strong> dispatches a <code>payment_success</code> event to registered subscribers (Audit Logs via Singleton Logger and Email Invoices via Factory).
                </p>
              </div>

              <form onSubmit={handleCheckout} className={styles.form}>
                <div className={styles.formGroupRow}>
                  <div className={styles.formGroup}>
                    <label className={styles.label}>Checkout Amount ($)</label>
                    <input
                      type="number"
                      step="0.01"
                      className={styles.input}
                      value={checkoutAmount}
                      onChange={(e) => setCheckoutAmount(e.target.value)}
                      required
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label className={styles.label}>Payment Strategy</label>
                    <select
                      className={styles.select}
                      value={checkoutMethod}
                      onChange={(e) => setCheckoutMethod(e.target.value as any)}
                    >
                      <option value="card">Credit Card Strategy</option>
                      <option value="paypal">PayPal Strategy</option>
                    </select>
                  </div>
                </div>

                {checkoutMethod === 'card' ? (
                  <div className={styles.formGroupRow}>
                    <div className={styles.formGroup}>
                      <label className={styles.label}>Cardholder Name</label>
                      <input
                        type="text"
                        className={styles.input}
                        value={cardHolder}
                        onChange={(e) => setCardHolder(e.target.value)}
                        required
                      />
                    </div>
                    <div className={styles.formGroup}>
                      <label className={styles.label}>Card Number</label>
                      <input
                        type="text"
                        className={styles.input}
                        value={cardNumber}
                        onChange={(e) => setCardNumber(e.target.value)}
                        required
                      />
                    </div>
                  </div>
                ) : (
                  <div className={styles.formGroup}>
                    <label className={styles.label}>PayPal Account Email</label>
                    <input
                      type="email"
                      className={styles.input}
                      value={paypalEmail}
                      onChange={(e) => setPaypalEmail(e.target.value)}
                      required
                    />
                  </div>
                )}

                {/* Subscriptions section */}
                <div style={{ background: 'rgba(255,255,255,0.02)', padding: '1rem', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)' }}>
                  <label className={styles.label} style={{ marginBottom: '0.6rem', display: 'block' }}>Event Observers (Subscribers)</label>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', cursor: 'pointer' }}>
                      <input
                        type="checkbox"
                        checked={subAuditLog}
                        onChange={(e) => setSubAuditLog(e.target.checked)}
                      />
                      Audit Log Subscriber (writes to app.log via Singleton)
                    </label>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', cursor: 'pointer' }}>
                      <input
                        type="checkbox"
                        checked={subEmailAlert}
                        onChange={(e) => setSubEmailAlert(e.target.checked)}
                      />
                      Email Invoice Subscriber (sends alert via Factory)
                    </label>
                  </div>

                  {subEmailAlert && (
                    <div className={styles.formGroup} style={{ marginTop: '0.8rem' }}>
                      <label className={styles.label}>Subscriber Alert Email Address</label>
                      <input
                        type="email"
                        className={styles.input}
                        value={emailRecipient}
                        onChange={(e) => setEmailRecipient(e.target.value)}
                        required
                      />
                    </div>
                  )}
                </div>

                <button type="submit" className={styles.btn}>
                  Execute Checkout
                </button>
              </form>

              {checkoutResult && (
                <div>
                  <div className={styles.outputTitle}>Transaction Receipt</div>
                  <pre className={styles.outputBox} style={{ color: checkoutResult.success ? '#00f2fe' : '#f56565' }}>
                    {JSON.stringify(checkoutResult, null, 2)}
                  </pre>
                </div>
              )}

              {/* Strategy & Observer Visualizer */}
              <div className={styles.visualization}>
                <div className={styles.label} style={{ textAlign: 'center' }}>Live Checkout Pipeline</div>
                <div className={styles.flowDiagram}>
                  <div className={`${styles.flowNode} ${
                    activeBehavioralNode === 'processor' ? styles.flowNodeActive : ''
                  }`}>
                    PaymentProcessor (Context)
                  </div>
                  <div className={styles.flowArrow}>↓</div>

                  <div className={`${styles.flowNode} ${
                    activeBehavioralNode === 'strategy' ? styles.flowNodeActive : ''
                  }`}>
                    PaymentStrategy ({checkoutMethod === 'card' ? 'CreditCardPayment' : 'PayPalPayment'})
                  </div>
                  <div className={styles.flowArrow}>↓</div>

                  <div className={`${styles.flowNode} ${
                    activeBehavioralNode === 'subject' ? styles.flowNodeActive : ''
                  }`}>
                    EventSubject (Publish "payment_success" event)
                  </div>
                  <div className={styles.flowArrow}>↓</div>

                  <div className={`${styles.flowNode} ${
                    activeBehavioralNode === 'observers' ? styles.flowNodeActive : ''
                  }`}>
                    Active Observers Notified:<br />
                    {subAuditLog && '• AuditLogSubscriber (Logger) '}<br />
                    {subEmailAlert && '• EmailAlertSubscriber (Factory)'}
                  </div>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Right Side: Server Console / Terminal Logs */}
        <section className={styles.consoleCard}>
          <div className={styles.consoleHeader}>
            <div className={styles.consoleTitle}>
              <div className={styles.terminalPulse} />
              <span>Real-Time Server Console logs</span>
            </div>
            <div className={styles.consoleActions}>
              <button onClick={handleClearLogs} className={`${styles.btn} ${styles.btnSecondary}`} style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem', boxShadow: 'none' }}>
                Clear Logs
              </button>
            </div>
          </div>

          <div ref={terminalRef} className={styles.terminal}>
            {logs.length === 0 ? (
              <div style={{ color: '#4a5568', fontStyle: 'italic', textAlign: 'center', marginTop: '4rem' }}>
                Console is empty. Perform sandbox actions to generate logs.
              </div>
            ) : (
              logs.map((line, idx) => renderLogLine(line, idx))
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
