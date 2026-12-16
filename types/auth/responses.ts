export interface UserData {
  id: number;
  mobile: string;
  name: string;
  date_of_birth: string | null;
  role: "user" | "admin";
  wallet_balance: string;
  is_superuser: boolean;
  date_joined: string;
}

export interface LoginData {
  success: boolean;
  message: string;
  tokens: {
    refresh: string;
    access: string;
  };
  user: UserData;
}

export type LoginPasswordResponse = LoginData;

export interface LoginSendOTPResponse {
  success: boolean;
  message: string;
  mobile: string;
}

export type VerifyOTPResponse = LoginData;

export interface SignUpSendOTPResponse {
  success: boolean;
  message: string;
  mobile: string;
}

export interface ResendOTPResponse {
  success: boolean;
  message: string;
  mobile: string;
  action: string;
}

export interface ForgotPasswordSendOTPResponse {
  success: boolean;
  message: string;
  mobile: string;
}

export interface ForgotPasswordResetResponse {
  success: boolean;
  message: string;
}

export interface ProfileResponse {
  success: boolean;
  user: UserData;
}


// User/Admin list item
export interface AdminUser extends UserData {
  is_active: boolean;
}

// User/Admin detail
export interface AdminUserDetail extends AdminUser {
  is_staff: boolean;
}

export interface GetAllUsersResponse {
  success: boolean;
  message: string;
  count: number
  next: string | null;
  previous: string | null;
  results: AdminUser[];
}

export interface GetUserByIDResponse {
  success: boolean;
  data: AdminUserDetail;
}

export interface AdminUserStatusResponse {
  success: boolean;
  message: string;
  data: AdminUserDetail;
}

export interface AdminCreateResponse {
  success: boolean;
  message: string;
  data: AdminUserDetail;
}

export interface AdminUpdateResponse {
  success: boolean;
  message: string;
  data: AdminUserDetail;
}