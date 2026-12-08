export const API_URL = "http://localhost:8000";

// ---------- Auth Storage Helpers ----------

export function getSavedUser() {
  try {
    const raw = localStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveAuth(authData) {
  localStorage.setItem("token", authData.access_token);
  localStorage.setItem("user", JSON.stringify(authData.user));
}

export function clearAuth() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
}

export function getImageUrl(imagePath) {
  if (!imagePath) return null;
  if (imagePath.startsWith("http")) return imagePath;
  return `${API_URL}${imagePath}`;
}

// ---------- Shared Fetch Helper ----------

async function request(path, options = {}) {
  const token = localStorage.getItem("token");
  const headers = { ...(options.headers || {}) };

  // Let the browser set Content-Type automatically for FormData (file uploads)
  if (!(options.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    // Handle both string errors and FastAPI/Pydantic validation error lists
    let message = "Something went wrong";
    if (typeof data.detail === "string") {
      message = data.detail;
    } else if (Array.isArray(data.detail) && data.detail.length > 0) {
      message = data.detail[0].msg || message;
    }
    throw new Error(message);
  }

  return data;
}

// ---------- Auth Endpoints ----------

export function signup(name, email, password) {
  return request("/auth/signup", {
    method: "POST",
    body: JSON.stringify({ name, email, password }),
  });
}

export function login(email, password) {
  return request("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export function adminLogin(email, password) {
  return request("/auth/admin-login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

// ---------- Public Books & Categories ----------

export function getBooks(search = "", categoryId = "") {
  const params = new URLSearchParams();
  if (search.trim()) params.append("search", search.trim());
  if (categoryId) params.append("category_id", categoryId);
  const query = params.toString();
  return request(`/books${query ? `?${query}` : ""}`);
}

export function getCategories() {
  return request("/categories");
}

// ---------- User Orders ----------

export function placeOrder(address, items) {
  return request("/orders", {
    method: "POST",
    body: JSON.stringify({ address, items }),
  });
}

export function getMyOrders() {
  return request("/my-orders");
}

// ---------- Admin Endpoints ----------

export function adminAddBook(formData) {
  return request("/admin/books", {
    method: "POST",
    body: formData,
  });
}

export function adminUpdateBook(bookId, formData) {
  return request(`/admin/books/${bookId}`, {
    method: "PUT",
    body: formData,
  });
}

export function adminDeleteBook(bookId) {
  return request(`/admin/books/${bookId}`, {
    method: "DELETE",
  });
}

export function adminAddCategory(name) {
  return request("/admin/categories", {
    method: "POST",
    body: JSON.stringify({ name }),
  });
}

export function adminDeleteCategory(categoryId) {
  return request(`/admin/categories/${categoryId}`, {
    method: "DELETE",
  });
}

export function adminGetUsers() {
  return request("/admin/users");
}

export function adminGetOrders() {
  return request("/admin/orders");
}

export function adminUpdateOrderStatus(orderId, status) {
  return request(`/admin/orders/${orderId}/status`, {
    method: "PUT",
    body: JSON.stringify({ status }),
  });
}
