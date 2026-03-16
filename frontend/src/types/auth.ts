export interface User {
  login: string;
  email: string;
  isSuperUser: boolean;
}

export interface LoginRequest {
  login: string;
  password: string;
}

export interface AuthResponse {
  data: {
    token: string;
    user: User;
  };
}
