export function saveAuth(data: any) {
    const user = data?.user;
    localStorage.setItem("token", data?.tokens?.access);
    localStorage.setItem("role", user?.role);
    localStorage.setItem(
        "isSuperAdmin",
        String(user?.is_superuser ?? false)
    );
    localStorage.setItem("userId", String(user?.id));
    localStorage.setItem("name", user?.name);
    localStorage.setItem("mobile", user?.mobile);
    localStorage.setItem("dob", user?.date_of_birth);
    localStorage.setItem("date_joined", user?.date_joined);
}

const AUTH_KEYS = [
    "token",
    "role",
    "isSuperAdmin",
    "userId",
    "name",
    "mobile",
    "dob",
    "wallet",
    "date_joined",
];

export function clearAuth() {
    if (typeof window === "undefined") return;

    AUTH_KEYS.forEach((key) => {
        localStorage.removeItem(key);
    });
}