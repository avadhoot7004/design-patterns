import * as fs from 'fs';
import * as path from 'path';

export class Logger {
  private static instance: Logger | null = null;
  private logFilePath: string;

  // Private constructor prevents direct instantiation
  private constructor() {
    // Resolve the log file path relative to the project root directory
    this.logFilePath = path.resolve(process.cwd(), 'app.log');
  }

  // Static method to get the singleton instance
  public static getInstance(): Logger {
    if (!Logger.instance) {
      Logger.instance = new Logger();
    }
    return Logger.instance;
  }

  // Internal log formatting and writing
  private writeLog(message: string): void {
    const timestamp = new Date().toISOString();
    const formattedMessage = `[${timestamp}] [INFO] ${message}`;

    // 1. Output to console
    console.log(formattedMessage);

    // 2. Append to log file
    try {
      fs.appendFileSync(this.logFilePath, formattedMessage + '\n', 'utf8');
    } catch (error) {
      console.error(`Failed to write log to file: ${(error as Error).message}`);
    }
  }

  public info(message: string): void {
    this.writeLog(message);
  }
}
