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

var db;
var request = indexedDB.open('myAssignments', 1);

request.onupgradeneeded = function () {
  request.result.createObjectStore('items', { autoIncrement: true });
};
request.onsuccess = function () {
  db = request.result;
  showItems();
};

function store() {
  return db.transaction('items', 'readwrite').objectStore('items');
}

function saveItem(item) {
  var save = store().add(item);
  save.transaction.oncomplete = showItems;
  save.transaction.onabort = function () { alert('Could not save. Storage may be full.'); };
}

function showItems() {
  var list = document.getElementById('workList');
  list.innerHTML = '';
  store().openCursor().onsuccess = function (e) {
    var cursor = e.target.result;
    if (!cursor) return;
    var item = cursor.value, key = cursor.key;

    var li = document.createElement('li');
    var a = document.createElement('a');
    a.textContent = item.name;
    if (item.file) {
      a.href = URL.createObjectURL(item.file);
      a.download = item.name;
    } else {
      a.href = item.url;
      a.target = '_blank';
    }

    var del = document.createElement('button');
    del.textContent = 'Delete';
    del.style.marginLeft = '10px';
    del.onclick = function () {
      store().delete(key).transaction.oncomplete = showItems;
    };

    li.append(a, del);
    list.append(li);
    cursor.continue();
  };
}

document.getElementById('addFile').onclick = function () {
  var file = document.getElementById('fileInput').files[0];
  if (file) saveItem({ name: file.name, file: file });
};

document.getElementById('addLink').onclick = function () {
  var url = document.getElementById('linkInput').value.trim();
  if (url.startsWith('http')) saveItem({ name: url, url: url });
};

var comments = JSON.parse(localStorage.getItem('comments') || '[]');

function showComments() {
  var list = document.getElementById('commentList');
  list.innerHTML = '';
  comments.forEach(function (c) {
    var div = document.createElement('div');
    div.className = 'comment-item';
    div.textContent = c.name + ': ' + c.text;
    list.append(div);
  });
}

document.getElementById('commentForm').onsubmit = function (e) {
  e.preventDefault();
  comments.push({
    name: document.getElementById('nameInput').value,
    text: document.getElementById('commentInput').value
  });
  localStorage.setItem('comments', JSON.stringify(comments));
  this.reset();
  showComments();
};

showComments();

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
