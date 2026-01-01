document.addEventListener('DOMContentLoaded', () => {
    initApp();
    handleHeaderScroll();
});

const MOCK_DATA = {
    recentlyPlayed: [
        { title: "Midnight City", img: "https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?w=300&q=80" },
        { title: "Morning Vibes", img: "https://images.unsplash.com/photo-1493225255756-d9584f8606e9?w=300&q=80" },
        { title: "Deep Focus", img: "https://images.unsplash.com/photo-1516280440614-37939bbacd81?w=300&q=80" },
        { title: "Lofi Beats", img: "https://images.unsplash.com/photo-1459749411177-042180ce673c?w=300&q=80" }
    ],
    madeForYou: [
        { title: "Daily Mix 1", subtitle: "Made for you", img: "https://images.unsplash.com/photo-1494232410401-ad00d5433cfa?w=300&q=80" },
        { title: "Discover Weekly", subtitle: "New music alert", img: "https://images.unsplash.com/photo-1514525253344-771c996f2df4?w=300&q=80" },
        { title: "Release Radar", subtitle: "Catch up now", img: "https://images.unsplash.com/photo-1420161907993-e298aa95c479?w=300&q=80" }
    ],
    uploads: [
        { title: "How to master the art of silence", creator: "Modern Zen", views: "120K", time: "2 days ago", img: "https://images.unsplash.com/photo-1518005020481-a3851b9799b7?w=400&q=80" },
        { title: "Top 10 places to visit in 2024", creator: "Travel Freak", views: "890K", time: "5 hours ago", img: "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=400&q=80" },
        { title: "Coding Music for Deep Work", creator: "Code Flow", views: "2.1M", time: "1 month ago", img: "https://images.unsplash.com/photo-1550439062-609e1531270e?w=400&q=80" },
        { title: "The future of AI in Design", creator: "Tech Talk", views: "45K", time: "12 hours ago", img: "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=400&q=80" }
    ]
};

function initApp() {
    renderRecentlyPlayed();
    renderMadeForYou();
    renderLatestUploads();
    setupCategoryClicks();
}

function renderRecentlyPlayed() {
    const container = document.getElementById('recently-played');
    container.innerHTML = MOCK_DATA.recentlyPlayed.map(item => `
        <div class="square-card">
            <img src="${item.img}" alt="${item.title}" loading="lazy" class="skeleton">
            <p>${item.title}</p>
        </div>
    `).join('');
}

function renderMadeForYou() {
    const container = document.getElementById('made-for-you');
    container.innerHTML = MOCK_DATA.madeForYou.map(item => `
        <div class="square-card">
            <img src="${item.img}" alt="${item.title}" loading="lazy" class="skeleton">
            <p>${item.title}</p>
            <span>${item.subtitle}</span>
        </div>
    `).join('');
}

function renderLatestUploads() {
    const container = document.getElementById('latest-uploads');
    container.innerHTML = MOCK_DATA.uploads.map(item => `
        <div class="list-item">
            <img src="${item.img}" class="list-thumb skeleton" loading="lazy">
            <div class="list-content">
                <div class="list-title">${item.title}</div>
                <div class="list-meta">${item.creator} • ${item.views} • ${item.time}</div>
            </div>
        </div>
    `).join('');
    
    // Remove skeleton class once images load
    document.querySelectorAll('.skeleton').forEach(img => {
        img.onload = () => img.classList.remove('skeleton');
    });
}

function handleHeaderScroll() {
    const header = document.getElementById('main-header');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 10) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });
}

function setupCategoryClicks() {
    const chips = document.querySelectorAll('.chip');
    chips.forEach(chip => {
        chip.addEventListener('click', () => {
            chips.forEach(c => c.classList.remove('active'));
            chip.classList.add('active');
        });
    });
}