setInterval(showTime, 1000);

function showTime() {
  var now = new Date();

  var timeText = now.toLocaleTimeString('en-MY', {
    hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false
  });

  var dateText = now.toLocaleDateString('ms-MY', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
  });

  var timeBox = document.getElementById('demoTime');
  var dateBox = document.getElementById('demoDate');
  if (timeBox) { timeBox.textContent = timeText; }
  if (dateBox) { dateBox.textContent = dateText; }
}

function showNotification() {
  var box = document.getElementById('notify');
  if (box) { box.textContent = 'Hello! Assalamualaikum, nice to meet you!'; }
}

showTime();

function goToPage(pageUrl) {
  window.location.href = pageUrl;
}

var GoToPage = goToPage;

(function markCurrentPage() {
  var currentFile = location.pathname.split('/').pop() || 'pg1.html';
  var doors = document.querySelectorAll('.menu-btn[data-page]');
  doors.forEach(function (door) {
    if (door.getAttribute('data-page') === currentFile) {
      door.classList.add('active');
    }
  });
})();

document.querySelectorAll('img').forEach(function (img) {
  img.addEventListener('error', function () {
    img.style.display = 'none';
  });
});

function toggleTheme() {
  var dark = document.body.classList.toggle('dark');
  var btn = document.getElementById('themeBtn');
  if (btn) { btn.textContent = dark ? '☀︎' : '☾'; }
  try { localStorage.setItem('theme', dark ? 'dark' : 'light'); } catch (e) {}
}

(function applySavedTheme() {
  var saved = 'light';
  try { saved = localStorage.getItem('theme') || 'light'; } catch (e) {}
  if (saved === 'dark') {
    document.body.classList.add('dark');
    var btn = document.getElementById('themeBtn');
    if (btn) { btn.textContent = '☀︎'; }
  }
})();
