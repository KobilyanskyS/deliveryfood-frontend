export type Tokens = {
  accessToken: string;
  refreshToken: string;
};

export type AuthResponse = {
  message?: string;
  tokens?: Tokens;
};
