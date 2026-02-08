const toggleButton = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");

if (toggleButton && navLinks) {
  toggleButton.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("open");
    toggleButton.setAttribute("aria-expanded", String(isOpen));
  });
}

const storageKeys = {
  users: "mlm_users",
  currentUser: "mlm_current_user",
  referrals: "mlm_referrals",
};

const defaultMetrics = {
  totalEarnings: 0,
  walletBalance: 0,
  totalReferrals: 0,
  teamSize: 0,
};

const readStorage = (key, fallback) => {
  const value = localStorage.getItem(key);
  if (!value) {
    return fallback;
  }
  try {
    return JSON.parse(value);
  } catch (error) {
    return fallback;
  }
};

const writeStorage = (key, value) => {
  localStorage.setItem(key, JSON.stringify(value));
};

const generateReferralCode = (name) => {
  const initials = name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 3)
    .toUpperCase();
  const random = Math.floor(10000 + Math.random() * 90000);
  return `${initials}${random}`;
};

const setStatusMessage = (element, message, type = "info") => {
  if (!element) {
    return;
  }
  element.textContent = message;
  element.dataset.type = type;
};

const populateReferralFromUrl = () => {
  const referralInput = document.querySelector("#referral");
  if (!referralInput) {
    return;
  }
  const params = new URLSearchParams(window.location.search);
  const referralCode = params.get("ref");
  if (referralCode) {
    referralInput.value = referralCode;
    referralInput.readOnly = true;
  }
};

const handleRegistration = () => {
  const form = document.querySelector("#register-form");
  const status = document.querySelector("#register-status");
  if (!form) {
    return;
  }
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(form);
    const fullName = formData.get("full-name")?.trim();
    const mobile = formData.get("mobile")?.trim();
    const email = formData.get("email")?.trim().toLowerCase();
    const password = formData.get("password")?.trim();
    const confirm = formData.get("confirm")?.trim();
    const referralCode = formData.get("referral")?.trim();

    if (!fullName || !mobile || !email || !password) {
      setStatusMessage(status, "Please fill in all required fields.", "error");
      return;
    }
    if (password !== confirm) {
      setStatusMessage(status, "Passwords do not match.", "error");
      return;
    }

    const users = readStorage(storageKeys.users, []);
    const existing = users.find(
      (user) => user.email === email || user.mobile === mobile
    );
    if (existing) {
      setStatusMessage(status, "An account already exists with these details.", "error");
      return;
    }

    const newUser = {
      id: Date.now(),
      fullName,
      mobile,
      email,
      password,
      referralCode: generateReferralCode(fullName),
      referredBy: referralCode || null,
      metrics: { ...defaultMetrics },
      createdAt: new Date().toISOString(),
    };

    users.push(newUser);
    writeStorage(storageKeys.users, users);
    writeStorage(storageKeys.currentUser, newUser.id);

    const referrals = readStorage(storageKeys.referrals, []);
    if (referralCode) {
      referrals.push({
        referralCode,
        newMember: newUser.fullName,
        joinedAt: new Date().toISOString(),
      });
      writeStorage(storageKeys.referrals, referrals);
    }

    form.reset();
    setStatusMessage(
      status,
      `Welcome ${newUser.fullName}! Your referral code is ${newUser.referralCode}.`,
      "success"
    );
    window.location.href = "dashboard.html";
  });
};

const handleLogin = () => {
  const form = document.querySelector("#login-form");
  const status = document.querySelector("#login-status");
  if (!form) {
    return;
  }
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(form);
    const identifier = formData.get("identifier")?.trim().toLowerCase();
    const password = formData.get("password")?.trim();
    const users = readStorage(storageKeys.users, []);
    const match = users.find(
      (user) =>
        (user.email === identifier || user.mobile === identifier) &&
        user.password === password
    );
    if (!match) {
      setStatusMessage(status, "Invalid login credentials.", "error");
      return;
    }
    writeStorage(storageKeys.currentUser, match.id);
    setStatusMessage(status, `Welcome back, ${match.fullName}!`, "success");
    window.location.href = "dashboard.html";
  });
};

const handleDashboard = () => {
  const dashboard = document.querySelector("#dashboard");
  if (!dashboard) {
    return;
  }
  const users = readStorage(storageKeys.users, []);
  const currentUserId = readStorage(storageKeys.currentUser, null);
  const currentUser = users.find((user) => user.id === currentUserId);

  if (!currentUser) {
    window.location.href = "login.html";
    return;
  }

  const totalEarnings = document.querySelector("#total-earnings");
  const walletBalance = document.querySelector("#wallet-balance");
  const totalReferrals = document.querySelector("#total-referrals");
  const teamSize = document.querySelector("#team-size");
  const referralLink = document.querySelector("#referral-link");
  const memberName = document.querySelector("#member-name");

  const metrics = currentUser.metrics || { ...defaultMetrics };
  totalEarnings.textContent = `₹ ${metrics.totalEarnings.toLocaleString("en-IN")}`;
  walletBalance.textContent = `₹ ${metrics.walletBalance.toLocaleString("en-IN")}`;
  totalReferrals.textContent = metrics.totalReferrals;
  teamSize.textContent = metrics.teamSize;
  referralLink.textContent = `bluelift.in/join?ref=${currentUser.referralCode}`;
  memberName.textContent = currentUser.fullName;
};

document.addEventListener("DOMContentLoaded", () => {
  populateReferralFromUrl();
  handleRegistration();
  handleLogin();
  handleDashboard();
});
