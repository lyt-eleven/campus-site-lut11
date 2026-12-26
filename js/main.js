/* ==========================================================
   河南交通职业技术学院 · 校园风采展示网站
   公共交互脚本 main.js
   包含：横幅轮播、返回顶部、表单校验、入场动画、导航高亮
   ========================================================== */

/* 一、首页横幅轮播：自动切换 + 圆点指示 + 鼠标悬停暂停 */
(function () {
  var banner = document.getElementById("banner");
  if (!banner) {
    return;
  }

  var slides = banner.querySelectorAll(".banner-slide");
  var dots = banner.querySelectorAll(".banner-dots button");
  var currentIndex = 0;
  var timer = null;
  var interval = 2500; /* 切换间隔不少于两秒 */

  function showSlide(index) {
    currentIndex = index;
    for (var i = 0; i < slides.length; i++) {
      slides[i].classList.remove("current");
      dots[i].classList.remove("current");
    }
    slides[currentIndex].classList.add("current");
    dots[currentIndex].classList.add("current");
  }

  function nextSlide() {
    var next = (currentIndex + 1) % slides.length;
    showSlide(next);
  }

  function startTimer() {
    timer = setInterval(nextSlide, interval);
  }

  function stopTimer() {
    clearInterval(timer);
    timer = null;
  }

  /* 圆点点击切换 */
  for (var d = 0; d < dots.length; d++) {
    dots[d].addEventListener("click", function () {
      var index = Number(this.getAttribute("data-index"));
      showSlide(index);
      stopTimer();
      startTimer();
    });
  }

  /* 鼠标悬停在横幅上时暂停轮播，移开后继续 */
  banner.addEventListener("mouseenter", stopTimer);
  banner.addEventListener("mouseleave", startTimer);

  startTimer();
})();

/* 二、返回顶部按钮：滚动超过一定距离显示，点击平滑回到顶部 */
(function () {
  var backTop = document.getElementById("back-top");
  if (!backTop) {
    return;
  }

  function onScroll() {
    if (window.scrollY > 300) {
      backTop.classList.add("show");
    } else {
      backTop.classList.remove("show");
    }
  }

  window.addEventListener("scroll", onScroll);

  backTop.addEventListener("click", function () {
    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  });
})();

/* 三、联系页面留言表单：非空校验 + 本机留言板（localStorage 保存、查看、删除） */
(function () {
  var form = document.getElementById("message-form");
  if (!form) {
    return;
  }

  var tip = document.getElementById("form-tip");
  var listEl = document.getElementById("message-list");
  var emptyEl = document.getElementById("message-empty");
  var STORAGE_KEY = "campus_messages_v1";

  /* 读取本机留言，数据损坏时容错返回空数组 */
  function loadMessages() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      var data = raw ? JSON.parse(raw) : [];
      return Array.isArray(data) ? data : [];
    } catch (e) {
      return [];
    }
  }

  /* 保存留言到本机浏览器 */
  function saveMessages(messages) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
    } catch (e) {
      tip.textContent = "浏览器存储不可用，留言未能保存。";
    }
  }

  /* 渲染留言列表；统一用 textContent 写入，避免用户输入被当作 HTML 执行 */
  function renderMessages() {
    var messages = loadMessages();
    listEl.innerHTML = "";

    if (messages.length === 0) {
      emptyEl.style.display = "block";
      return;
    }
    emptyEl.style.display = "none";

    /* 最新留言排在最前面 */
    messages.slice().reverse().forEach(function (msg, revIndex) {
      var realIndex = messages.length - 1 - revIndex;

      var li = document.createElement("li");
      li.className = "message-item";

      var head = document.createElement("div");
      head.className = "message-head";

      var nameEl = document.createElement("span");
      nameEl.className = "message-name";
      nameEl.textContent = msg.name;

      var timeEl = document.createElement("span");
      timeEl.className = "message-time";
      timeEl.textContent = msg.time;

      head.appendChild(nameEl);
      head.appendChild(timeEl);

      var contentEl = document.createElement("p");
      contentEl.className = "message-content";
      contentEl.textContent = msg.message;

      var delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "message-del";
      delBtn.textContent = "删除";
      delBtn.setAttribute("data-index", String(realIndex));
      delBtn.addEventListener("click", function () {
        var current = loadMessages();
        current.splice(Number(delBtn.getAttribute("data-index")), 1);
        saveMessages(current);
        renderMessages();
      });

      li.appendChild(head);
      li.appendChild(contentEl);
      li.appendChild(delBtn);
      listEl.appendChild(li);
    });
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var name = document.getElementById("visitor-name").value.trim();
    var message = document.getElementById("visitor-message").value.trim();

    if (name === "") {
      tip.textContent = "请填写您的姓名后再提交留言。";
      return;
    }
    if (message === "") {
      tip.textContent = "留言内容不能为空，请写下您想说的话。";
      return;
    }

    /* 生成 yyyy-MM-dd HH:mm 格式时间 */
    var now = new Date();
    var time = now.getFullYear() + "-" +
      String(now.getMonth() + 1).padStart(2, "0") + "-" +
      String(now.getDate()).padStart(2, "0") + " " +
      String(now.getHours()).padStart(2, "0") + ":" +
      String(now.getMinutes()).padStart(2, "0");

    var messages = loadMessages();
    messages.push({ name: name, message: message, time: time });
    saveMessages(messages);
    renderMessages();

    tip.textContent = "感谢您的留言，" + name + "！留言已保存在本机，可在下方查看。";
    form.reset();
  });

  /* 页面加载时先渲染本机已有的留言 */
  renderMessages();
})();

/* 四、板块淡入类预留：页面内容始终可见，动画由轮播与悬停效果承担 */
(function () {
  var items = document.querySelectorAll(".fade-in");
  for (var i = 0; i < items.length; i++) {
    items[i].classList.add("visible");
  }
})();

/* 五、导航当前页高亮：根据当前页面文件名匹配对应链接 */
(function () {
  var navLinks = document.querySelectorAll(".main-nav a");
  var currentPage = location.pathname.split("/").pop() || "index.html";

  for (var i = 0; i < navLinks.length; i++) {
    var href = navLinks[i].getAttribute("href");
    if (href === currentPage) {
      navLinks[i].classList.add("active");
    }
  }
})();
