const initialNotices = [
  {
    id: 1,
    title: "Quarter Examination Clearance",
    category: "Academic",
    date: "2026-11-20",
    displayDate: "November 20, 2026",
    message: "Settle class requirements and get your exam permit before November 20, 2026."
  },
  {
    id: 2,
    title: "SHS Coding Challenge Registration",
    category: "Event",
    date: "2026-11-25",
    displayDate: "November 25, 2026",
    message: "Open to all Senior High School learners. Register with your adviser by November 25, 2026."
  },
  {
    id: 3,
    title: "Research Proposal Submission",
    category: "Academic",
    date: "2026-11-28",
    displayDate: "November 28, 2026",
    message: "Submit final group research titles and outlines on or before November 28, 2026."
  },
  {
    id: 4,
    title: "Campus Clean-Up & Tree Care Drive",
    category: "General",
    date: "2026-11-30",
    displayDate: "November 30, 2026",
    message: "Bring basic gardening or cleaning tools for the scheduled campus clean-up activity."
  }
];

const splash = document.getElementById("splash");
const login = document.getElementById("login");
const register = document.getElementById("register");
const home = document.getElementById("home");

const noticesList = document.getElementById("noticesList");
const noticeCount = document.getElementById("noticeCount");
const searchInput = document.getElementById("search");
const filterButtons = document.querySelectorAll(".pill");
const themeToggle = document.getElementById("themeToggle");

const logForm = document.getElementById("logForm");
const regForm = document.getElementById("regForm");
const noticeForm = document.getElementById("noticeForm");

const logMsg = document.getElementById("logMsg");
const regMsg = document.getElementById("regMsg");
const noticeMsg = document.getElementById("noticeMsg");

const guestButtons = document.getElementById("guestButtons");
const userButtons = document.getElementById("userButtons");
const userGreeting = document.getElementById("userGreeting");

let allNotices = JSON.parse(localStorage.getItem("anhs_notices") || "null") || [...initialNotices];
let activeCategory = "all";
let splashTimer = null;

const screens = [splash, login, register, home];

function showScreen(target) {
  clearTimeout(splashTimer);
  screens.forEach((screen) => screen?.classList.add("hidden"));
  target?.classList.remove("hidden");
}

function renderNotices(items) {
  noticesList.innerHTML = "";
  noticeCount.textContent = `${items.length} ${items.length === 1 ? "notice" : "notices"}`;

  if (!items.length) {
    const empty = document.createElement("p");
    empty.className = "muted";
    empty.textContent = "No matching notices found.";
    noticesList.appendChild(empty);
    return;
  }

  const fragment = document.createDocumentFragment();

  items.forEach((item) => {
    const article = document.createElement("article");
    article.className = "notice-card";

    const badge = document.createElement("span");
    badge.className = "badge";
    badge.textContent = item.category;

    const title = document.createElement("h3");
    title.textContent = item.title;

    const meta = document.createElement("p");
    meta.className = "meta";
    const time = document.createElement("time");
    if (item.date) time.setAttribute("datetime", item.date);
    time.textContent = item.displayDate;
    meta.appendChild(time);

    const body = document.createElement("p");
    body.textContent = item.message;

    article.append(badge, title, meta, body);
    fragment.appendChild(article);
  });

  noticesList.appendChild(fragment);
}

function applyFilters() {
  const query = searchInput.value.trim().toLowerCase();
  const filtered = allNotices.filter((n) => {
    const matchCat = activeCategory === "all" || n.category === activeCategory;
    const matchText =
      n.title.toLowerCase().includes(query) ||
      n.message.toLowerCase().includes(query) ||
      n.category.toLowerCase().includes(query);
    return matchCat && matchText;
  });
  renderNotices(filtered);
}

searchInput?.addEventListener("input", applyFilters);

filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    activeCategory = btn.dataset.filter;
    applyFilters();
  });
});

themeToggle?.addEventListener("click", () => {
  const html = document.documentElement;
  const isDark = html.dataset.theme === "dark";
  html.dataset.theme = isDark ? "light" : "dark";
  themeToggle.textContent = isDark ? "Dark Mode" : "Light Mode";
});

function getUsers() {
  return JSON.parse(localStorage.getItem("users") || "[]");
}

function getSessionUser() {
  return JSON.parse(sessionStorage.getItem("user") || "null");
}

function syncHeaderAuth() {
  const user = getSessionUser();
  if (user) {
    guestButtons.classList.add("hidden");
    userButtons.classList.remove("hidden");
    userGreeting.textContent = `Welcome, ${user.name}`;
  } else {
    guestButtons.classList.remove("hidden");
    userButtons.classList.add("hidden");
    userGreeting.textContent = "";
  }
}

document.getElementById("homeLogin")?.addEventListener("click", () => {
  logMsg.textContent = "";
  showScreen(login);
});

document.getElementById("homeRegister")?.addEventListener("click", () => {
  regMsg.textContent = "";
  showScreen(register);
});

document.getElementById("footerLogin")?.addEventListener("click", (e) => {
  e.preventDefault();
  logMsg.textContent = "";
  showScreen(login);
});

document.getElementById("footerRegister")?.addEventListener("click", (e) => {
  e.preventDefault();
  regMsg.textContent = "";
  showScreen(register);
});

document.getElementById("toRegister")?.addEventListener("click", (e) => {
  e.preventDefault();
  regMsg.textContent = "";
  showScreen(register);
});

document.getElementById("toLogin")?.addEventListener("click", (e) => {
  e.preventDefault();
  logMsg.textContent = "";
  showScreen(login);
});

document.getElementById("loginBack")?.addEventListener("click", (e) => {
  e.preventDefault();
  showScreen(home);
});

document.getElementById("registerBack")?.addEventListener("click", (e) => {
  e.preventDefault();
  showScreen(home);
});

document.getElementById("logout")?.addEventListener("click", () => {
  sessionStorage.removeItem("user");
  syncHeaderAuth();
  showScreen(home);
});

regForm?.addEventListener("submit", (e) => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(regForm));
  regMsg.className = "message";

  if (!data.name.trim()) {
    regMsg.textContent = "Enter your name.";
    return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    regMsg.textContent = "Enter a valid email address.";
    return;
  }
  if (data.password.length < 8) {
    regMsg.textContent = "The password needs at least 8 characters.";
    return;
  }
  if (data.password !== data.confirm) {
    regMsg.textContent = "The two passwords do not match.";
    return;
  }

  const email = data.email.trim().toLowerCase();
  const users = getUsers();
  if (users.some((u) => u.email === email)) {
    regMsg.textContent = "That email is already registered.";
    return;
  }

  users.push({ name: data.name.trim(), email });
  localStorage.setItem("users", JSON.stringify(users));
  regForm.reset();
  logMsg.className = "message ok";
  logMsg.textContent = "Account created. Please log in.";
  showScreen(login);
});

logForm?.addEventListener("submit", (e) => {
  e.preventDefault();
  const email = logForm.elements.email.value.trim().toLowerCase();
  const password = logForm.elements.password.value;
  const user = getUsers().find((u) => u.email === email);

  if (!user || password.length < 8) {
    logMsg.className = "message";
    logMsg.textContent = "The email or password is not right.";
    return;
  }

  sessionStorage.setItem("user", JSON.stringify(user));
  logForm.reset();
  logMsg.textContent = "";
  syncHeaderAuth();
  showScreen(home);
});

noticeForm?.addEventListener("submit", (e) => {
  e.preventDefault();
  const title = noticeForm.elements.title.value.trim();
  const category = noticeForm.elements.category.value;
  const dateVal = noticeForm.elements.date.value;
  const message = noticeForm.elements.message.value.trim();

  if (!title || !message) {
    noticeMsg.className = "message";
    noticeMsg.textContent = "Please fill in both title and message.";
    return;
  }

  const displayDate = dateVal
    ? new Date(dateVal + "T00:00:00").toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      })
    : new Date().toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      });

  const newNotice = {
    id: Date.now(),
    title,
    category,
    date: dateVal,
    displayDate,
    message,
  };

  allNotices = [newNotice, ...allNotices];
  localStorage.setItem("anhs_notices", JSON.stringify(allNotices));
  applyFilters();
  noticeForm.reset();
  noticeMsg.className = "message ok";
  noticeMsg.textContent = "Notice posted!";
});

renderNotices(allNotices);
syncHeaderAuth();
showScreen(splash);
splashTimer = setTimeout(() => {
  showScreen(home);
}, 5000);