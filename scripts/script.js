document.addEventListener('DOMContentLoaded', function() {
    // Элементы DOM
    const menuToggle = document.getElementById('menuToggle');
    const menuClose = document.getElementById('menuClose');
    const sideMenu = document.getElementById('sideMenu');
    const menuOverlay = document.getElementById('menuOverlay');
    const loginBtn = document.getElementById('loginBtn');
    const addEventBtn = document.getElementById('addEventBtn');
    const eventModal = document.getElementById('eventModal');
    const modalClose = document.getElementById('modalClose');
    const cancelBtn = document.getElementById('cancelBtn');
    const submitBtn = document.getElementById('submitBtn');
    const adminAlert = document.getElementById('adminAlert');
    const calendarDays = document.getElementById('calendarDays');
    const monthYear = document.getElementById('monthYear');
    const prevMonthBtn = document.getElementById('prevMonth');
    const nextMonthBtn = document.getElementById('nextMonth');
    const eventsList = document.getElementById('eventsList');
    const selectedDateSpan = document.getElementById('selectedDate');
    const timerSection = document.getElementById('timerSection');
    const timerDays = document.getElementById('days');
    const timerHours = document.getElementById('hours');
    const timerMinutes = document.getElementById('minutes');
    const timerSeconds = document.getElementById('seconds');
    const nextEventTitle = document.getElementById('nextEventTitle');
    const currentDateSpan = document.getElementById('currentDate');
    const modalDateSpan = document.getElementById('modalDate');
    
    // Переменные состояния
    let currentDate = new Date();
    let selectedDate = null;
    let events = {
        '2023-10-15': [
            { time: '09:00', title: 'Открытие олимпиады', description: 'Торжественное открытие предметной олимпиады' },
            { time: '14:30', title: 'Собрание студсовета', description: 'Плановое собрание студенческого совета' }
        ],
        '2023-10-20': [
            { time: '10:00', title: 'Консультация по математике', description: 'Консультация для групп М-21 и М-22' }
        ],
        '2023-10-25': [
            { time: '11:00', title: 'День открытых дверей', description: 'Для абитуриентов и их родителей' },
            { time: '15:00', title: 'Спортивные соревнования', description: 'Волейбол между группами' }
        ],
        '2023-10-30': [
            { time: '13:00', title: 'Защита проектов', description: 'Защита курсовых проектов групп ИС-31' }
        ]
    };
    
    // Инициализация
    updateCurrentDate();
    renderCalendar(currentDate);
    timerSection.style.display = 'none';
    
    // Функции
    function updateCurrentDate() {
        const now = new Date();
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        currentDateSpan.textContent = now.toLocaleDateString('ru-RU', options);
    }
    
    function renderCalendar(date) {
        const year = date.getFullYear();
        const month = date.getMonth();
        
        // Устанавливаем заголовок месяца
        const monthNames = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 
                           'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
        monthYear.textContent = `${monthNames[month]} ${year}`;
        
        // Очищаем календарь
        calendarDays.innerHTML = '';
        
        // Первый день месяца
        const firstDay = new Date(year, month, 1);
        // Последний день месяца
        const lastDay = new Date(year, month + 1, 0);
        // День недели первого дня месяца (0 - воскресенье, 1 - понедельник и т.д.)
        const firstDayIndex = firstDay.getDay() === 0 ? 6 : firstDay.getDay() - 1;
        // Последний день месяца
        const lastDate = lastDay.getDate();
        // Предыдущий месяц
        const prevLastDay = new Date(year, month, 0).getDate();
        
        // Добавляем пустые ячейки для дней предыдущего месяца
        for (let i = firstDayIndex; i > 0; i--) {
            const day = prevLastDay - i + 1;
            const dayElement = document.createElement('div');
            dayElement.classList.add('empty');
            dayElement.textContent = day;
            calendarDays.appendChild(dayElement);
        }
        
        // Добавляем дни текущего месяца
        const today = new Date();
        for (let i = 1; i <= lastDate; i++) {
            const dayElement = document.createElement('div');
            const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
            
            // Добавляем номер дня
            const dayNumber = document.createElement('div');
            dayNumber.classList.add('day-number');
            dayNumber.textContent = i;
            dayElement.appendChild(dayNumber);
            
            // Проверяем, есть ли события в этот день
            if (events[dateStr]) {
                dayElement.classList.add('has-event');
                const eventDot = document.createElement('div');
                eventDot.classList.add('event-dot');
                dayElement.appendChild(eventDot);
            }
            
            // Проверяем, сегодня ли это день
            if (i === today.getDate() && month === today.getMonth() && year === today.getFullYear()) {
                dayElement.classList.add('today');
            }
            
            // Проверяем, выбран ли этот день
            if (selectedDate && selectedDate.toDateString() === new Date(dateStr).toDateString()) {
                dayElement.classList.add('selected');
            }
            
            dayElement.addEventListener('click', () => selectDate(new Date(dateStr)));
            calendarDays.appendChild(dayElement);
        }
        
        // Добавляем пустые ячейки для следующих месяцев
        const totalCells = 42; // 6 строк * 7 дней
        const cellsAdded = firstDayIndex + lastDate;
        const nextDays = totalCells - cellsAdded;
        
        for (let i = 1; i <= nextDays; i++) {
            const dayElement = document.createElement('div');
            dayElement.classList.add('empty');
            dayElement.textContent = i;
            calendarDays.appendChild(dayElement);
        }
    }
    
    function selectDate(date) {
        selectedDate = date;
        renderCalendar(currentDate);
        displayEvents(date);
        displayTimerForNextEvent(date);
        
        // Обновляем отображение выбранной даты
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        selectedDateSpan.textContent = date.toLocaleDateString('ru-RU', options);
    }
    
    function displayEvents(date) {
        eventsList.innerHTML = '';
        const dateStr = formatDate(date);
        
        if (events[dateStr] && events[dateStr].length > 0) {
            events[dateStr].forEach(event => {
                const eventElement = document.createElement('div');
                eventElement.classList.add('event-item');
                eventElement.innerHTML = `
                    <div class="event-time">${event.time}</div>
                    <div class="event-title">${event.title}</div>
                    <div class="event-desc">${event.description}</div>
                `;
                eventsList.appendChild(eventElement);
            });
        } else {
            eventsList.innerHTML = '<p class="no-events">На эту дату событий нет</p>';
        }
    }
    
    function displayTimerForNextEvent(date) {
        const dateStr = formatDate(date);
        
        if (events[dateStr] && events[dateStr].length > 0) {
            // Берем первое событие дня
            const firstEvent = events[dateStr][0];
            timerSection.style.display = 'block';
            nextEventTitle.textContent = `До "${firstEvent.title}"`;
            
            // Устанавливаем время события (сегодня, время из события)
            const [hours, minutes] = firstEvent.time.split(':');
            const eventDateTime = new Date(date);
            eventDateTime.setHours(parseInt(hours), parseInt(minutes), 0, 0);
            
            // Запускаем таймер
            startTimer(eventDateTime);
        } else {
            timerSection.style.display = 'none';
        }
    }
    
    function startTimer(eventDate) {
        function updateTimer() {
            const now = new Date().getTime();
            const distance = eventDate.getTime() - now;
            
            if (distance < 0) {
                timerDays.textContent = '00';
                timerHours.textContent = '00';
                timerMinutes.textContent = '00';
                timerSeconds.textContent = '00';
                return;
            }
            
            const days = Math.floor(distance / (1000 * 60 * 60 * 24));
            const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
            const seconds = Math.floor((distance % (1000 * 60)) / 1000);
            
            timerDays.textContent = String(days).padStart(2, '0');
            timerHours.textContent = String(hours).padStart(2, '0');
            timerMinutes.textContent = String(minutes).padStart(2, '0');
            timerSeconds.textContent = String(seconds).padStart(2, '0');
        }
        
        updateTimer();
        setInterval(updateTimer, 1000);
    }
    
    function formatDate(date) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }
    
    // Обработчики событий
    menuToggle.addEventListener('click', function() {
        sideMenu.style.left = '0';
        menuOverlay.style.display = 'block';
    });
    
    menuClose.addEventListener('click', function() {
        sideMenu.style.left = '-400px';
        menuOverlay.style.display = 'none';
    });
    
    menuOverlay.addEventListener('click', function() {
        sideMenu.style.left = '-400px';
        menuOverlay.style.display = 'none';
    });
    
    loginBtn.addEventListener('click', function() {
        alert('Функция входа в систему. В реальном приложении здесь будет форма авторизации.');
    });
    
    addEventBtn.addEventListener('click', function() {
        if (!selectedDate) {
            alert('Пожалуйста, выберите дату для добавления события');
            return;
        }
        
        // Показываем модальное окно
        eventModal.style.display = 'flex';
        eventModal.classList.add('active');
        
        // Устанавливаем выбранную дату в модальном окне
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        modalDateSpan.textContent = selectedDate.toLocaleDateString('ru-RU', options);
        
        // Всегда показываем сообщение об отсутствии прав администратора
        adminAlert.style.display = 'block';
    });
    
    modalClose.addEventListener('click', function() {
        eventModal.style.display = 'none';
        eventModal.classList.remove('active');
    });
    
    cancelBtn.addEventListener('click', function() {
        eventModal.style.display = 'none';
        eventModal.classList.remove('active');
    });
    
    submitBtn.addEventListener('click', function() {
        // В реальном приложении здесь будет код добавления события
        alert('В реальном приложении событие будет добавлено после проверки прав администратора.');
        eventModal.style.display = 'none';
        eventModal.classList.remove('active');
    });
    
    // Навигация по месяцам
    prevMonthBtn.addEventListener('click', function() {
        currentDate.setMonth(currentDate.getMonth() - 1);
        renderCalendar(currentDate);
    });
    
    nextMonthBtn.addEventListener('click', function() {
        currentDate.setMonth(currentDate.getMonth() + 1);
        renderCalendar(currentDate);
    });
    
    // Имитация выбора сегодняшней даты при загрузке
    setTimeout(() => {
        selectDate(new Date());
    }, 500);
});