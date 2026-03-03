// ============================================
// УПРАВЛЕНИЕ ДАННЫМИ (отделено от отрисовки)
// ============================================

const STORAGE_KEYS = {
    TASKS: 'todo_tasks',
    THEME: 'todo_theme',
    LAST_VISIT: 'todo_last_visit'
};

// Получить все задачи из localStorage
function loadTasks() {
    try {
        const tasks = localStorage.getItem(STORAGE_KEYS.TASKS);
        return tasks ? JSON.parse(tasks) : [];
    } catch (error) {
        console.error('Ошибка при загрузке задач:', error);
        return [];
    }
}

// Сохранить задачи в localStorage
function saveTasks(tasks) {
    try {
        localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(tasks));
    } catch (error) {
        console.error('Ошибка при сохранении задач:', error);
    }
}

// Получить сохранённую тему
function loadTheme() {
    try {
        const theme = localStorage.getItem(STORAGE_KEYS.THEME);
        return theme || 'light-theme';
    } catch (error) {
        console.error('Ошибка при загрузке темы:', error);
        return 'light-theme';
    }
}

// Сохранить тему в localStorage
function saveTheme(theme) {
    try {
        localStorage.setItem(STORAGE_KEYS.THEME, theme);
    } catch (error) {
        console.error('Ошибка при сохранении темы:', error);
    }
}

// Получить дату последнего визита
function getLastVisit() {
    try {
        return localStorage.getItem(STORAGE_KEYS.LAST_VISIT);
    } catch (error) {
        console.error('Ошибка при получении даты визита:', error);
        return null;
    }
}

// Сохранить текущее время как дату последнего визита
function updateLastVisit() {
    try {
        const now = new Date();
        const lastVisit = getLastVisit();
        const formattedNow = now.toLocaleString('ru-RU', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        });
        
        if (lastVisit) {
            console.log('📅 Последний визит: ' + lastVisit);
        }
        
        localStorage.setItem(STORAGE_KEYS.LAST_VISIT, formattedNow);
    } catch (error) {
        console.error('Ошибка при обновлении даты визита:', error);
    }
}

// Сгенерировать уникальный ID для задачи
function generateId() {
    return Date.now() + Math.random().toString(36).substr(2, 9);
}

// Добавить новую задачу в массив
function addTaskToData(text) {
    const tasks = loadTasks();
    const newTask = {
        id: generateId(),
        text: text.trim(),
        isCompleted: false
    };
    tasks.push(newTask);
    saveTasks(tasks);
    return newTask;
}

// Удалить задачу из массива
function deleteTaskFromData(id) {
    let tasks = loadTasks();
    tasks = tasks.filter(task => task.id !== id);
    saveTasks(tasks);
}

// Переключить статус завершённости задачи
function toggleTaskStatus(id) {
    const tasks = loadTasks();
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.isCompleted = !task.isCompleted;
        saveTasks(tasks);
    }
}

// Получить статистику
function getStatistics() {
    const tasks = loadTasks();
    const total = tasks.length;
    const completed = tasks.filter(t => t.isCompleted).length;
    return { total, completed };
}

// ============================================
// ОТРИСОВКА ИНТЕРФЕЙСА
// ============================================

const taskInput = document.getElementById('taskInput');
const addBtn = document.getElementById('addBtn');
const taskList = document.getElementById('taskList');
const emptyState = document.getElementById('emptyState');
const totalTasksEl = document.getElementById('totalTasks');
const completedTasksEl = document.getElementById('completedTasks');
const progressFill = document.getElementById('progressFill');
const themeToggle = document.getElementById('themeToggle');
const clearBtn = document.getElementById('clearBtn');
const infoSection = document.getElementById('infoSection');

// Инициализация темы БЕЗ мигания
function initializeTheme() {
    const theme = loadTheme();
    const isDarkTheme = theme === 'dark-theme';
    document.body.classList.toggle('dark-theme', isDarkTheme);
    updateThemeButtonText();
}

// Обновить текст кнопки темы
function updateThemeButtonText() {
    const isDark = document.body.classList.contains('dark-theme');
    themeToggle.textContent = isDark ? '☀️ Тема' : '🌙 Тема';
}

// Переключить тему
function toggleTheme() {
    const isDark = document.body.classList.contains('dark-theme');
    document.body.classList.toggle('dark-theme');
    const newTheme = isDark ? 'light-theme' : 'dark-theme';
    saveTheme(newTheme);
    updateThemeButtonText();
}

// Отрисовать список задач
function renderTasks() {
    const tasks = loadTasks();
    taskList.innerHTML = '';

    if (tasks.length === 0) {
        emptyState.style.display = 'block';
    } else {
        emptyState.style.display = 'none';
        tasks.forEach(task => {
            const li = document.createElement('li');
            li.className = 'task-item' + (task.isCompleted ? ' completed' : '');
            li.dataset.id = task.id;

            const checkbox = document.createElement('input');
            checkbox.type = 'checkbox';
            checkbox.className = 'task-checkbox';
            checkbox.checked = task.isCompleted;
            checkbox.addEventListener('change', () => {
                toggleTaskStatus(task.id);
                renderTasks();
                updateStatistics();
            });

            const taskText = document.createElement('span');
            taskText.className = 'task-text';
            taskText.textContent = task.text;
            taskText.addEventListener('click', () => {
                checkbox.click();
            });

            const deleteBtn = document.createElement('button');
            deleteBtn.className = 'delete-btn';
            deleteBtn.textContent = '✕ Удалить';
            deleteBtn.addEventListener('click', () => {
                deleteTaskFromData(task.id);
                renderTasks();
                updateStatistics();
            });

            li.appendChild(checkbox);
            li.appendChild(taskText);
            li.appendChild(deleteBtn);
            taskList.appendChild(li);
        });
    }
}

// Обновить статистику
function updateStatistics() {
    const { total, completed } = getStatistics();
    totalTasksEl.textContent = total;
    completedTasksEl.textContent = completed;

    const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);
    progressFill.style.width = percentage + '%';
}

// Обновить информационный блок с датой последнего визита
function updateInfoSection() {
    const lastVisit = getLastVisit();
    let infoHTML = '';

    if (lastVisit) {
        infoHTML = `<strong>📅 Последний визит:</strong> ${lastVisit}`;
    } else {
        infoHTML = '<strong>👋 Добро пожаловать!</strong> Это ваш первый визит.';
    }

    infoSection.innerHTML = infoHTML;
}

// Добавить новую задачу
function addTask() {
    const text = taskInput.value.trim();

    if (text === '') {
        alert('Пожалуйста, введите текст задачи');
        taskInput.focus();
        return;
    }

    addTaskToData(text);
    taskInput.value = '';
    taskInput.focus();
    renderTasks();
    updateStatistics();
}

// Очистить все задачи
function clearAllTasks() {
    if (confirm('Вы уверены, что хотите удалить все задачи? Это действие нельзя отменить.')) {
        try {
            localStorage.removeItem(STORAGE_KEYS.TASKS);
            renderTasks();
            updateStatistics();
        } catch (error) {
            console.error('Ошибка при очистке:', error);
        }
    }
}

// ============================================
// ИНИЦИАЛИЗАЦИЯ И ОБРАБОТЧИКИ СОБЫТИЙ
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    // Инициализация темы БЕЗ мигания (до отрисовки)
    initializeTheme();
    
    // Загрузка и обновление данных
    updateLastVisit();
    renderTasks();
    updateStatistics();
    updateInfoSection();

    // Обработчик события добавления задачи по кнопке
    addBtn.addEventListener('click', addTask);

    // Обработчик события добавления задачи по Enter
    taskInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            addTask();
        }
    });

    // Обработчик переключения темы
    themeToggle.addEventListener('click', toggleTheme);

    // Обработчик очистки всех задач
    clearBtn.addEventListener('click', clearAllTasks);
});