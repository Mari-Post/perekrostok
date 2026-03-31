async function loadEventsManifest() {
    try {
        const response = await fetch('/data/events-manifest.json');
        const manifest = await response.json();
        return manifest;
    } catch (error) {
        console.error('Ошибка при загрузке манифеста событий:', error);
        return [];
    }
}

async function loadAnnouncements() {
    try {
        const response = await fetch('/data/announcements.json');
        const announcements = await response.json();
        return announcements;
    } catch (error) {
        console.error('Ошибка при загрузке объявлений:', error);
        return [];
    }
}

async function loadEventById(id) {
    try {
        const response = await fetch(`/data/events/${id}.json`);
        const event = await response.json();
        return event;
    } catch (error) {
        console.error(`Ошибка при загрузке события ${id}:`, error);
        return null;
    }
}

function createEventCard(event, horizontal = false) {
    return `
        <article class="event-card ${horizontal ? 'horizontal' : ''}">
            <img src="${event.image}" alt="${event.title}" class="event-image">
            <div class="event-details">
                <span class="event-date">${new Date(event.date).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                <h3 class="event-title">
                    <a href="/pages/event-detail.html?id=${event.id}">${event.title}</a>
                </h3>
                <p class="event-brief">${event.brief}</p>
                <a href="/pages/event-detail.html?id=${event.id}" class="event-link">
                    Подробнее 
                    <i data-lucide="chevron-right" style="width: 18px; height: 18px;"></i>
                </a>
            </div>
        </article>
    `;
}

async function initHome() {
    // Последние события
    const grid = document.getElementById('latest-events-grid');
    if (grid) {
        const manifest = await loadEventsManifest();
        const latestIds = manifest.slice(0, 3);
        const events = await Promise.all(latestIds.map(loadEventById));
        grid.innerHTML = events.filter(e => e !== null).map(e => createEventCard(e, false)).join('');
    }

    // Объявления
    const announcementsContainer = document.getElementById('announcements-container');
    if (announcementsContainer) {
        const announcements = await loadAnnouncements();
        const activeAnnouncements = announcements.filter(a => a.active);

        if (activeAnnouncements.length > 0) {
            announcementsContainer.innerHTML = activeAnnouncements.map(a => `
                <article class="announcement-card has-image">
                    ${a.image ? `<img src="${a.image}" alt="${a.title}" class="announcement-image">` : ''}
                    <div class="announcement-content">
                        <div class="announcement-label">
                            <i data-lucide="megaphone"></i>
                            Новости клуба
                        </div>
                        <h4>${a.title}</h4>
                        <p>${a.content}</p>
                        <a href="/pages/announcement-detail.html?id=${a.id}" class="btn-text">
                            Читать полностью
                            <i data-lucide="arrow-right"></i>
                        </a>
                    </div>
                </article>
            `).join('');

            // Re-initialize icons for new elements
            if (typeof lucide !== 'undefined') {
                lucide.createIcons();
            }
        } else {
            // Hide the entire section if no active announcements
            const section = announcementsContainer.closest('.announcements');
            if (section) section.style.display = 'none';
        }
    }
}

async function initEventsPage() {
    const grid = document.getElementById('all-events-grid');
    if (!grid) return;

    const manifest = await loadEventsManifest();
    const events = await Promise.all(manifest.map(loadEventById));
    grid.innerHTML = events.filter(e => e !== null).map(e => createEventCard(e, true)).join('');
    
    // Инициализация иконок после добавления в DOM
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }
}

async function initEventDetail() {
    const container = document.getElementById('event-detail-container');
    if (!container) return;

    const urlParams = new URLSearchParams(window.location.search);
    const eventId = urlParams.get('id');

    if (!eventId) {
        container.innerHTML = '<h2>Событие не найдено</h2>';
        return;
    }

    const event = await loadEventById(eventId);

    if (!event) {
        container.innerHTML = '<h2>Событие не найдено</h2>';
        return;
    }

    // Обновляем заголовок страницы
    document.title = `${event.title} | PerekröstOk club`;

    container.innerHTML = `
        <div class="event-detail-header">
            <span class="event-date">${new Date(event.date).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
            <h1>${event.title}</h1>
        </div>
        <article class="event-full">
            <div class="event-full-image-container">
                <img src="${event.image}" alt="${event.title}" class="event-full-image">
            </div>
            <div class="event-full-content">
                <div class="event-full-info">
                    <div class="event-full-description">
                        ${event.description}
                    </div>
                </div>
            </div>
        </article>
    `;
}

async function initAnnouncementDetail() {
    const container = document.getElementById('announcement-detail-container');
    if (!container) return;

    const urlParams = new URLSearchParams(window.location.search);
    const annId = urlParams.get('id');

    if (!annId) {
        container.innerHTML = '<h2>Объявление не найдено</h2>';
        return;
    }

    const announcements = await loadAnnouncements();
    const ann = announcements.find(a => a.id === annId);

    if (!ann) {
        container.innerHTML = '<h2>Объявление не найдено</h2>';
        return;
    }

    document.title = `${ann.title} | PerekröstOk club`;

    container.innerHTML = `
        <div class="event-detail-header">
            <span class="event-date">Новости клуба</span>
            <h1>${ann.title}</h1>
        </div>
        <article class="event-full">
            <div class="event-full-image-container">
                <img src="${ann.image || '/assets/placeholder.jpg'}" alt="${ann.title}" class="event-full-image">
            </div>
            <div class="event-full-content">
                <div class="event-full-info">
                    <div class="event-full-description">
                        ${ann.description}
                    </div>
                </div>
            </div>
        </article>
    `;
}

function initEmailProtection() {
    const emailEl = document.getElementById('contact-email');
    if (emailEl) {
        const u = 'perekrostok.club';
        const d = 'gmail.com';
        emailEl.textContent = u + '@' + d;
        emailEl.href = 'mailto:' + u + '@' + d;
    }
}

// Запуск инициализации в зависимости от текущей страницы
document.addEventListener('DOMContentLoaded', () => {
    initHome();
    initEventsPage();
    initEventDetail();
    initAnnouncementDetail();
    initEmailProtection();

    // Mobile Menu Toggle
    const menuToggle = document.querySelector('.menu-toggle');
    const navLinks = document.querySelector('.nav-links');

    if (menuToggle && navLinks) {
        menuToggle.addEventListener('click', () => {
            navLinks.classList.toggle('nav-active');
            menuToggle.classList.toggle('toggle-active');
            
            if (navLinks.classList.contains('nav-active')) {
                menuToggle.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-x"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>';
            } else {
                menuToggle.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-menu"><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/></svg>';
            }
        });

        // Close menu when link is clicked
        navLinks.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                navLinks.classList.remove('nav-active');
                menuToggle.classList.remove('toggle-active');
                menuToggle.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-menu"><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/></svg>';
            });
        });
    }

    // Инициализация иконок Lucide
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }
});
