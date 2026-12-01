// script.js — интерактивность сайта-презентации дизайн-проекта «Доставка еды»
"use strict";

/* ---------- 1. Тексты экранов мобильного приложения ---------- */
var SCREENS = {
  onboarding: {
    title: "Экран 1. Знакомство",
    text: "Первый запуск объясняет ценность приложения и содержит одно главное " +
          "действие — кнопку «Начать», чтобы не перегружать пользователя."
  },
  home: {
    title: "Экран 2. Каталог",
    text: "Категории, фильтры и карточки блюд с ценой и временем приготовления. " +
          "Добавление в корзину выполняется одним нажатием прямо из списка."
  },
  dish: {
    title: "Экран 3. Карточка блюда",
    text: "Крупное изображение, состав, выбор размера порции и заметная цена. " +
          "Кнопка «В корзину» закреплена в нижней части экрана."
  },
  cart: {
    title: "Экран 4. Корзина",
    text: "Список выбранных блюд с изменением количества, итоговая сумма " +
          "и подсказка об условиях бесплатной доставки."
  },
  checkout: {
    title: "Экран 5. Оформление",
    text: "Все данные заказа на одном экране: адрес, телефон, способ оплаты " +
          "и итоговая сумма. Пользователь не переключается между страницами."
  },
  track: {
    title: "Экран 6. Отслеживание",
    text: "Пошаговая шкала статусов заказа, карточка курьера и время прибытия. " +
          "Состояния различаются цветом и размером индикатора."
  }
};

/* ---------- 2. Работа с адресной строкой (демонстрационные режимы) ---------- */
var params = new URLSearchParams(window.location.search);

if (params.get("theme") === "dark") {
  document.body.classList.add("theme-dark");
}

var only = params.get("only");
if (only) {
  document.body.classList.add("iso");
  var target = document.getElementById(only);
  if (target) {
    target.classList.add("show");
  }
}

/* ---------- 3. Переключение светлой и тёмной темы ---------- */
var themeBtn = document.getElementById("themeBtn");
var themeIcon = document.getElementById("themeIcon");

function isDark() {
  return document.body.classList.contains("theme-dark");
}

if (themeBtn) {
  themeBtn.addEventListener("click", function () {
    document.body.classList.toggle("theme-dark");
    themeIcon.textContent = isDark() ? "☀" : "◐";
    try {
      localStorage.setItem("dostavka-theme", isDark() ? "dark" : "light");
    } catch (e) {
      // сохранение недоступно — тема просто не запоминается
    }
  });
}

try {
  if (localStorage.getItem("dostavka-theme") === "dark" && !params.get("theme")) {
    document.body.classList.add("theme-dark");
  }
} catch (e) {
  // хранилище недоступно
}

/* ---------- 4. Галерея экранов ---------- */
var tabs = document.querySelectorAll("#screenTabs .tab");
var screenTitle = document.getElementById("screenTitle");
var screenText = document.getElementById("screenText");

function showScreen(name) {
  var screens = document.querySelectorAll(".screen[data-screen]");
  for (var i = 0; i < screens.length; i++) {
    screens[i].classList.toggle("is-active",
      screens[i].getAttribute("data-screen") === name);
  }
  for (var j = 0; j < tabs.length; j++) {
    tabs[j].classList.toggle("is-on", tabs[j].getAttribute("data-screen") === name);
  }
  var info = SCREENS[name];
  if (info && screenTitle && screenText) {
    screenTitle.textContent = info.title;
    screenText.textContent = info.text;
  }
}

for (var t = 0; t < tabs.length; t++) {
  tabs[t].addEventListener("click", function () {
    showScreen(this.getAttribute("data-screen"));
  });
}

if (params.get("screen")) {
  showScreen(params.get("screen"));
}

/* ---------- 5. Фильтры каталога ---------- */
var chips = document.querySelectorAll(".chips .chip");
for (var c = 0; c < chips.length; c++) {
  chips[c].addEventListener("click", function () {
    var group = this.parentNode.querySelectorAll(".chip");
    for (var k = 0; k < group.length; k++) {
      group[k].classList.remove("is-on");
    }
    this.classList.add("is-on");
  });
}

/* ---------- 6. Калькулятор доставки ---------- */
var orderSum = document.getElementById("orderSum");
var distance = document.getElementById("distance");
var deliveryCost = document.getElementById("deliveryCost");
var deliveryNote = document.getElementById("deliveryNote");

var BASE_COST = 300;
var COST_PER_KM = 50;
var FREE_FROM = 5000;

function calculate() {
  if (!orderSum || !distance || !deliveryCost) {
    return;
  }
  var sum = Number(orderSum.value) || 0;
  var km = Number(distance.value) || 0;
  var cost;

  if (sum >= FREE_FROM) {
    cost = 0;
    deliveryNote.textContent = "Заказ от " + FREE_FROM + " ₸ — доставка бесплатная";
  } else {
    cost = Math.round(BASE_COST + COST_PER_KM * km);
    deliveryNote.textContent = BASE_COST + " ₸ + " + COST_PER_KM + " ₸ за каждый километр";
  }
  deliveryCost.textContent = cost === 0 ? "бесплатно" : cost + " ₸";
}

if (orderSum && distance) {
  orderSum.addEventListener("input", calculate);
  distance.addEventListener("input", calculate);
  calculate();
}


/* ---------- 7. Проверка и сохранение формы ---------- */
var form = document.getElementById("feedbackForm");
var nameInput = document.getElementById("nameInput");
var emailInput = document.getElementById("emailInput");
var messageInput = document.getElementById("messageInput");
var formError = document.getElementById("formError");
var formOk = document.getElementById("formOk");
var savedCount = document.getElementById("savedCount");

var EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function readRequests() {
  try {
    return JSON.parse(localStorage.getItem("dostavka-requests")) || [];
  } catch (e) {
    return [];
  }
}

function updateCounter() {
  if (savedCount) {
    savedCount.textContent = String(readRequests().length);
  }
}

function markError(input, hasError) {
  var field = input.parentNode;
  if (field && field.classList) {
    field.classList.toggle("is-error", hasError);
  }
}

function showError(text) {
  formError.textContent = text;
  formOk.textContent = "";
}

if (form) {
  form.addEventListener("submit", function (event) {
    event.preventDefault();

    var name = nameInput.value.trim();
    var email = emailInput.value.trim();
    var message = messageInput.value.trim();
    var valid = true;

    markError(nameInput, name.length < 2);
    markError(emailInput, !EMAIL_PATTERN.test(email));
    markError(messageInput, message.length < 5);

    if (name.length < 2) {
      showError("Укажите имя — не менее двух символов.");
      valid = false;
    } else if (!EMAIL_PATTERN.test(email)) {
      showError("Введите корректный адрес электронной почты.");
      valid = false;
    } else if (message.length < 5) {
      showError("Комментарий должен содержать не менее пяти символов.");
      valid = false;
    }

    if (!valid) {
      return;
    }

    var requests = readRequests();
    requests.push({
      name: name,
      email: email,
      message: message,
      date: new Date().toLocaleString("ru-RU")
    });

    try {
      localStorage.setItem("dostavka-requests", JSON.stringify(requests));
    } catch (e) {
      // сохранение недоступно
    }

    formError.textContent = "";
    formOk.textContent = "Заявка сохранена. Спасибо, " + name + "!";
    form.reset();
    markError(nameInput, false);
    markError(emailInput, false);
    markError(messageInput, false);
    updateCounter();
  });
}

updateCounter();

/* ---------- 8. Демонстрационные состояния для скриншотов ---------- */
if (params.get("demo") === "error" && form) {
  nameInput.value = "А";
  emailInput.value = "aigerim.mail.kz";
  messageInput.value = "Привет";
  form.dispatchEvent(new Event("submit"));
}

if (params.get("demo") === "calc" && orderSum) {
  orderSum.value = "3200";
  distance.value = "7";
  calculate();
}

