export interface LoginPasswordPayload {
  mobile: string;
  password: string;
}

export interface LoginSendOTPPayload {
  mobile: string;
}

export interface VerifyOTPPayload {
  mobile: string;
  otp: string;
  action: string;
}

export interface ResendOTPPayload {
  mobile: string;
  action: string;
}

export interface SignUpSendOTPPayload {
  name: string;
  date_of_birth: string;
  password: string;
  mobile: string;
}

export interface ForgotPasswordSendOTPPayload {
  mobile: string;
}

export interface ForgotPasswordResetPayload {
  mobile: string;
  otp: string;
  new_password: string;
  confirm_new_password: string;
}

// Admin
export interface GetAllUsersPayload {
  endPoint?: string;
}

export interface GetUserByIDPayload {
  endPoint: string;
}

// Change normal user's active status
export interface AdminUserStatusPayload {
  endPoint: string;
  is_active: boolean;
}

// Create regular admin
export interface AdminCreatePayload {
  name: string;
  mobile: string;
  date_of_birth?: string | null;
  password: string;
  confirm_password: string;
}

// Update regular admin
export interface AdminUpdatePayload {
  name?: string;
  mobile?: string;
  date_of_birth?: string | null;
  password?: string;
  confirm_password?: string;
  is_active?: boolean;
}

// Admin Dashboard
export interface AdminDashboardPayload {
  endPoint?: string;
}
