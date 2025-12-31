import api, { clearAuthTokens, setAuthTokens } from "./client";

export interface LoginPayload {
  username: string;
  password: string;
}

export interface RegisterPayload extends LoginPayload {
  email: string;
  first_name?: string;
  last_name?: string;
  role: string;
  phone_number?: string;
  date_of_birth?: string;
  confirm_password: string;
}

export const login = async (payload: LoginPayload) => {
  const { data } = await api.post("/accounts/auth/token/", payload);
  setAuthTokens(data.access, data.refresh);
  return data.user;
};

export const register = async (payload: RegisterPayload) => {
  await api.post("/accounts/auth/register/", payload);
  return login({ username: payload.username, password: payload.password });
};

export const fetchCurrentUser = async () => {
  const { data } = await api.get("/accounts/auth/me/");
  return data;
};

export const logout = () => {
  clearAuthTokens();
};

