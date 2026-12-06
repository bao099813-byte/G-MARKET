const products = [
  {
    id: 1,
    name: "Thẻ Steam Wallet 100$ USD",
    price: 2450000,
    image: "https://images.unsplash.com/photo-1612287230202-1ff1d85d1bdf?w=500&q=80",
    category: "Thẻ Game",
    description: "Thẻ Steam Wallet dùng để nạp tiền và mua game bản quyền trên Steam."
  },
  {
    id: 2,
    name: "Chuột Gaming Razer Viper V2 Pro",
    price: 3290000,
    image: "https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?w=500&q=80",
    category: "Gaming Gear",
    description: "Chuột gaming nhẹ, cảm biến chính xác dành cho các tựa game cạnh tranh."
  },
  {
    id: 3,
    name: "Tai Nghe Logitech G Pro X Wireless",
    price: 4150000,
    image: "https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=500&q=80",
    category: "Gaming Gear",
    description: "Tai nghe không dây với âm thanh rõ nét, phù hợp chơi game và giải trí."
  },
  {
    id: 4,
    name: "Skin Valorant Elderflame Vandal",
    price: 850000,
    image: "https://images.unsplash.com/photo-1542751371-adc38448a05e?w=500&q=80",
    category: "Vật Phẩm",
    description: "Vật phẩm trang trí lấy cảm hứng từ thế giới game Valorant."
  },
  {
    id: 5,
    name: "Bàn Phím Cơ Asus ROG Strix Scope",
    price: 2890000,
    image: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=500&q=80",
    category: "Gaming Gear",
    description: "Bàn phím cơ gaming có đèn RGB và khung phím chắc chắn."
  },
  {
    id: 6,
    name: "Thẻ Garena 500.000 VNĐ",
    price: 475000,
    image: "https://images.unsplash.com/photo-1534423861386-85a16f5d13fd?w=500&q=80",
    category: "Thẻ Game",
    description: "Thẻ nạp Garena dùng cho các trò chơi hỗ trợ Garena."
  }
];

const CART_KEY = "gmarket_cart";
const USERS_KEY = "gmarket_users";
const CURRENT_USER_KEY = "gmarket_current_user";
const API_PRODUCTS_KEY = "gmarket_api_products";
let apiProducts = readStorage(API_PRODUCTS_KEY, []);
let selectedCategory = "All";

function readStorage(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch (error) {
    console.error(`Không thể đọc dữ liệu ${key} trong localStorage:`, error);
    return fallback;
  }
}

function saveStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error(`Không thể lưu dữ liệu ${key} vào localStorage:`, error);
    alert("Không thể lưu dữ liệu. Vui lòng kiểm tra dung lượng lưu trữ của trình duyệt.");
  }
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

function formatCurrency(amount) {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND"
  }).format(amount);
}

function getCatalog() {
  return products.concat(Array.isArray(apiProducts) ? apiProducts : []);
}
