
/* Шаг 05 */

var FAV_KEY = 'kitis-de:fav';
var GROUP = 'ИСр24-1';
var SCHEDULE = window.SCHEDULE;



function renderDay(dayIndex) {
    var day = SCHEDULE.days[dayIndex];
    var app = document.getElementById('app');

    if (!day || !day.lessons || !day.lessons.length) {
        app.innerHTML =
            '<h2 class="day-title">' +
            (day ? day.weekday : '') +
            '</h2><p>Пар нет</p>';
        return;
    }

    var cards = day.lessons.map(function (l) {
        var room = l.room === null || l.room === undefined
            ? 'Дистант'
            : 'ауд. ' + l.room;

        return '<div class="lesson-card" ' +
            'data-start="' + l.start + '" ' +
            'data-end="' + l.end + '" ' +
            'style="--subject-color: ' + l.color + '">' +
            '<span class="lesson-num">' + l.badge + '</span>' +
            '<div class="lesson-subject">' + l.subject + '</div>' +
            '<div class="lesson-meta">' +
            l.start + ' – ' + l.end + ' · ' +
            l.teacher + ' · ' + room +
            '</div>' +
            '</div>';
    }).join('');

    app.innerHTML =
        '<h2 class="day-title">' + day.weekday + '</h2>' +
        cards;
}



var params = new URLSearchParams(location.search);
var nowParam = params.get('now');

var demoNow = nowParam ? new Date(nowParam) : null;
var demoStartedAt = Date.now();

if (demoNow && isNaN(demoNow.getTime())) {
    demoNow = null;
}

function getNow() {
    if (demoNow) {
        return new Date(
            demoNow.getTime() + Date.now() - demoStartedAt
        );
    }

    return new Date();
}

function getDateKey(date) {
    var year = date.getFullYear();
    var month = String(date.getMonth() + 1).padStart(2, '0');
    var day = String(date.getDate()).padStart(2, '0');

    return year + '-' + month + '-' + day;
}



var dayButtons = document.querySelectorAll('.day-btn');
var selectedDayIndex = 0;

function selectDay(index) {
    index = Number(index);

    if (index < 0 || index >= SCHEDULE.days.length) {
        return;
    }

    selectedDayIndex = index;

    dayButtons.forEach(function (btn) {
        btn.classList.toggle(
            'active',
            Number(btn.dataset.day) === index
        );
    });

    renderDay(index);
    tick();
}

dayButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
        selectDay(btn.dataset.day);
    });
});

window.selectDay = selectDay;



var favButton = document.getElementById('fav-btn');

function updateFavorite() {
    var isFavorite = localStorage.getItem(FAV_KEY) === GROUP;

    favButton.setAttribute('aria-pressed', String(isFavorite));

    favButton.textContent = isFavorite
        ? '★ В избранном'
        : '☆ В избранное';
}

favButton.addEventListener('click', function () {
    if (localStorage.getItem(FAV_KEY) === GROUP) {
        localStorage.removeItem(FAV_KEY);
    } else {
        localStorage.setItem(FAV_KEY, GROUP);
    }

    updateFavorite();
});

updateFavorite();



function timeToMinutes(time) {
    var parts = time.split(':');

    return Number(parts[0]) * 60 + Number(parts[1]);
}

function tick() {
    var timer = document.getElementById('timer');
    var now = getNow();
    var day = SCHEDULE.days[selectedDayIndex];

    var cards = document.querySelectorAll('.lesson-card');

    cards.forEach(function (card) {
        card.classList.remove('current');
    });

    if (!day || day.date !== getDateKey(now)) {
        timer.textContent = '';
        return;
    }

    if (!day.lessons || !day.lessons.length) {
        timer.textContent = 'Пар нет';
        return;
    }

    var currentMinutes =
        now.getHours() * 60 +
        now.getMinutes() +
        now.getSeconds() / 60;

    var currentLesson = -1;
    var nextLesson = null;

    for (var i = 0; i < day.lessons.length; i++) {
        var lesson = day.lessons[i];

        var start = timeToMinutes(lesson.start);
        var end = timeToMinutes(lesson.end);

        if (start <= currentMinutes && currentMinutes < end) {
            currentLesson = i;
            break;
        }

        if (start > currentMinutes && !nextLesson) {
            nextLesson = lesson;
        }
    }

    if (currentLesson !== -1) {
        var lesson = day.lessons[currentLesson];

        if (cards[currentLesson]) {
            cards[currentLesson].classList.add('current');
        }

        var endParts = lesson.end.split(':');
        var endTime = new Date(now);

        endTime.setHours(
            Number(endParts[0]),
            Number(endParts[1]),
            0,
            0
        );

        var remainingSeconds =
            (endTime.getTime() - now.getTime()) / 1000;

        var minutes = Math.ceil(remainingSeconds / 60);

        timer.textContent =
            'До конца пары: ' + minutes + ' мин';

    } else if (nextLesson) {
        timer.textContent =
            'Следующая пара: ' + nextLesson.start;

    } else {
        timer.textContent = 'Пар нет';
    }
}



var initialDayIndex = 0;

if (demoNow) {
    var demoDate = getDateKey(demoNow);

    for (var i = 0; i < SCHEDULE.days.length; i++) {
        if (SCHEDULE.days[i].date === demoDate) {
            initialDayIndex = i;
            break;
        }
    }
}

selectDay(initialDayIndex);

setInterval(tick, 1000);
