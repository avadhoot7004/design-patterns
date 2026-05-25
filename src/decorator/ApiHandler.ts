export interface ApiRequest {
  path: string;
  method: string;
  headers: Record<string, string>;
  body?: any;
}

export interface ApiResponse {
  statusCode: number;
  body: string;
}

export interface ApiHandler {
  /**
   * Processes an incoming API request and returns an API response.
   */
  handleRequest(request: ApiRequest): Promise<ApiResponse>;
}
