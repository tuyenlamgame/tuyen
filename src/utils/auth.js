export const DEMO_USERS = [
  {
    id: "u1",
    name: "Ngô Thanh Tuyền",
    email: "NgoThanhTuyen@class.edu.vn",
    password: "123456",
    role: "Sinh viên",
  },
  {
    id: "u2",
    name: "Võ Gia Huy",
    email: "giahuy@class.edu.vn",
    password: "123456",
    role: "Nhóm trưởng",
  },
];

export function normalizeEmail(email = "") {
  return String(email).trim().toLowerCase();
}

export function toPublicUser(user) {
  if (!user) return null;
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role || "Thành viên",
  };
}

export function authenticateUser(users, email, password) {
  const cleanEmail = normalizeEmail(email);
  const rawPassword = String(password ?? "");

  if (!cleanEmail) {
    return { ok: false, error: "Vui lòng nhập email." };
  }

  if (!rawPassword) {
    return { ok: false, error: "Vui lòng nhập mật khẩu." };
  }

  const matched = users.find(
    (user) =>
      normalizeEmail(user.email) === cleanEmail && user.password === rawPassword
  );

  if (!matched) {
    return { ok: false, error: "Email hoặc mật khẩu chưa chính xác." };
  }

  return { ok: true, user: toPublicUser(matched) };
}

export function registerUser(users, { name, email, password, confirmPassword }) {
  const cleanName = String(name ?? "").trim();
  const cleanEmail = normalizeEmail(email);
  const rawPassword = String(password ?? "");
  const rawConfirm = String(confirmPassword ?? "");

  if (cleanName.length < 2) {
    return { ok: false, error: "Họ và tên cần ít nhất 2 ký tự." };
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return { ok: false, error: "Email chưa đúng định dạng." };
  }

  if (rawPassword.length < 6) {
    return { ok: false, error: "Mật khẩu cần tối thiểu 6 ký tự." };
  }

  if (rawPassword !== rawConfirm) {
    return { ok: false, error: "Mật khẩu xác nhận không khớp." };
  }

  const exists = users.some((user) => normalizeEmail(user.email) === cleanEmail);
  if (exists) {
    return { ok: false, error: "Email này đã được đăng ký." };
  }

  const newUser = {
    id: `u_${Date.now()}`,
    name: cleanName,
    email: cleanEmail,
    password: rawPassword,
    role: "Thành viên",
  };

  return {
    ok: true,
    user: toPublicUser(newUser),
    users: [...users, newUser],
  };
}
