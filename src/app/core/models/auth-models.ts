export interface RegisterRequest {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}

export interface ApiMeta {
  name: string;
  description: string;
  website: string;
  location: string;
  email: string;
}

export interface RegisterResponse {
  data: string;
  meta: ApiMeta;
}

export interface VerifyEmailRequest {
  email: string;
  code: string;
}

export interface VerifyEmailResponse {
  data: {
    accessToken: string;
    refreshToken: string;
  };
  meta: ApiMeta;
}

export interface LoginResponse {
  data: {
    accessToken: string;
    refreshToken: string;
  };
  meta: ApiMeta;
}

export interface ResendCodeResponse {
  data: number;
  meta: ApiMeta;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface ForgotPasswordResponse {
  data: string;
  meta: ApiMeta;
}
