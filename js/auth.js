function renderUser() {
  const authLink = document.getElementById("authLink");
  const userName = document.getElementById("userName");
  const currentUser = readStorage(CURRENT_USER_KEY, readStorage("currentUser", null));
  if (authLink) authLink.hidden = Boolean(currentUser);
  if (userName) {
    userName.hidden = !currentUser;
    userName.textContent = currentUser ? currentUser.name || currentUser.email : "";
    userName.title = "Nhấn để đăng xuất";
  }
}

async function hashPassword(password, salt) {
  const input = new TextEncoder().encode(`${salt}:${password}`);
  const digest = await crypto.subtle.digest("SHA-256", input);
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
}

function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  saveStorage("gmarket_theme", theme);
  const button = document.getElementById("themeToggle");
  if (button) {
    button.innerHTML = theme === "dark"
      ? '<i class="fa-solid fa-sun"></i>'
      : '<i class="fa-solid fa-moon"></i>';
    button.setAttribute("aria-label", theme === "dark" ? "Bật giao diện sáng" : "Bật giao diện tối");
  }
}

function initializeAuthForms() {
  const loginForm = document.getElementById("loginForm");
  const registerForm = document.getElementById("registerForm");
  const loginPanel = document.getElementById("loginPanel");
  const registerPanel = document.getElementById("registerPanel");

  if (!loginForm || !registerForm || !loginPanel || !registerPanel) return;

  document.querySelectorAll("[data-show-auth]").forEach(link => {
    link.addEventListener("click", event => {
      event.preventDefault();
      const showRegister = link.dataset.showAuth === "register";
      loginPanel.hidden = showRegister;
      registerPanel.hidden = !showRegister;
    });
  });

  if (window.location.hash === "#register") {
    loginPanel.hidden = true;
    registerPanel.hidden = false;
  }

  loginForm.addEventListener("submit", async event => {
    event.preventDefault();
    const email = document.getElementById("loginEmail").value.trim().toLowerCase();
    const password = document.getElementById("loginPassword").value;
    try {
      const users = readStorage(USERS_KEY, []);
      const user = users.find(account => account.email.toLowerCase() === email);
      if (!user || user.passwordHash !== await hashPassword(password, user.salt)) {
        alert("Email hoặc mật khẩu chưa chính xác.");
        return;
      }

      saveStorage(CURRENT_USER_KEY, { name: user.name, email: user.email });
      window.location.href = "../index.html";
    } catch (error) {
      console.error("Không thể xác thực tài khoản:", error);
      alert("Trình duyệt không hỗ trợ xác thực tài khoản. Vui lòng dùng trình duyệt mới hơn.");
    }
  });

  registerForm.addEventListener("submit", async event => {
    event.preventDefault();
    const name = document.getElementById("registerName").value.trim();
    const email = document.getElementById("registerEmail").value.trim().toLowerCase();
    const password = document.getElementById("registerPassword").value;
    const users = readStorage(USERS_KEY, []);

    if (users.some(user => user.email.toLowerCase() === email)) {
      alert("Email này đã được đăng ký. Vui lòng đăng nhập.");
      return;
    }

    try {
      const salt = Array.from(crypto.getRandomValues(new Uint8Array(16)),
        byte => byte.toString(16).padStart(2, "0")).join("");
      const passwordHash = await hashPassword(password, salt);
      users.push({ name, email, salt, passwordHash });
      saveStorage(USERS_KEY, users);
      saveStorage(CURRENT_USER_KEY, { name, email });
      window.location.href = "../index.html";
    } catch (error) {
      console.error("Không thể tạo tài khoản:", error);
      alert("Không thể tạo tài khoản bằng trình duyệt này. Hãy thử truy cập trang qua HTTPS hoặc localhost.");
    }
  });
}
