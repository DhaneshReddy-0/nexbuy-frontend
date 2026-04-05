import axios from "axios";

const BASE = process.env.REACT_APP_API_URL || "http://localhost:8080/api";

const api = axios.create({ baseURL: BASE });

// Attach JWT on every request
api.interceptors.request.use(config => {
  const token = localStorage.getItem("nb_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const ProductAPI = {
  getAll:       ()            => api.get("/products"),
  getById:      (id)          => api.get(`/products/${id}`),
  search:       (q)           => api.get(`/products/search?q=${encodeURIComponent(q)}`),
  getByCategory:(cat)         => api.get(`/products/category/${cat}`),
  getDeals:     ()            => api.get("/products/deals"),
  getTrending:  ()            => api.get("/products/trending"),
  getTopRated:  ()            => api.get("/products/top-rated"),
  getNexPlus:   ()            => api.get("/products/nexplus"),
  getUnder:     (price)       => api.get(`/products/under/${price}`),
  getPriceRange:(min,max)     => api.get(`/products/price-range?min=${min}&max=${max}`),
  getSimilar:   (id, cat)     => api.get(`/products/${id}/similar?category=${cat}`),
  addReview:    (id, data)    => api.post(`/products/${id}/reviews`, data),
};

export const OrderAPI = {
  place:        (data)        => api.post("/orders", data),
  getByUser:    (uid)         => api.get(`/orders/user/${uid}`),
  track:        (trackingId)  => api.get(`/orders/track/${trackingId}`),
  updateStatus: (id, status)  => api.patch(`/orders/${id}/status?status=${status}`),
  cancel:       (id)          => api.patch(`/orders/${id}/cancel`),
};

export const WishlistAPI = {
  get:    (uid)              => api.get(`/wishlist/user/${uid}`),
  add:    (data)             => api.post("/wishlist", data),
  remove: (uid, pid)         => api.delete(`/wishlist/user/${uid}/product/${pid}`),
};

export const AlertAPI = {
  get:    (uid)              => api.get(`/alerts/user/${uid}`),
  create: (data)             => api.post("/alerts", data),
  delete: (id)               => api.delete(`/alerts/${id}`),
};

export const UserAPI = {
  getProfile:   (id)         => api.get(`/users/${id}`),
  topUpWallet:  (id, amount) => api.patch(`/users/${id}/wallet/topup?amount=${amount}`),
  upgrade:      (id, tier)   => api.patch(`/users/${id}/membership?tier=${tier}`),
};

export default api;
