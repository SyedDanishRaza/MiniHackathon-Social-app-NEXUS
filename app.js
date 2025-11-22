// State Management
let currentUser = null;
let allPosts = [];
let currentFilter = 'latest';
let editingPostId = null;

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadFromStorage();
    checkAuth();
    initEventListeners();
});

function loadFromStorage() {
    const users = localStorage.getItem('nexus_users');
    const posts = localStorage.getItem('nexus_posts');
    const user = localStorage.getItem('nexus_current_user');

    if (!users) localStorage.setItem('nexus_users', JSON.stringify([]));
    if (!posts) localStorage.setItem('nexus_posts', JSON.stringify([]));
    if (user) currentUser = JSON.parse(user);

    allPosts = posts ? JSON.parse(posts) : [];
}

function checkAuth() {
    if (currentUser) {
        showApp();
    }
}

// Event Listeners
function initEventListeners() {

    // Auth
    document.getElementById('signupForm').addEventListener('submit', handleSignup);
    document.getElementById('loginForm').addEventListener('submit', handleLogin);

    document.getElementById('showLogin').addEventListener('click', (e) => {
        e.preventDefault();
        document.getElementById('signupPage').classList.add('hidden');
        document.getElementById('loginPage').classList.remove('hidden');
    });

    document.getElementById('showSignup').addEventListener('click', (e) => {
        e.preventDefault();
        document.getElementById('loginPage').classList.add('hidden');
        document.getElementById('signupPage').classList.remove('hidden');
    });

    // Navigation
    document.getElementById('logoBtn').addEventListener('click', () => navigateTo('home'));
    document.getElementById('userInfoBtn').addEventListener('click', () => navigateTo('profile'));
    document.getElementById('logoutBtn').addEventListener('click', handleLogout);

    document.querySelectorAll('.sidebar-item').forEach(item => {
        const page = item.dataset.page;
        if (page) item.addEventListener('click', () => navigateTo(page));
    });

    document.querySelectorAll('.mobile-nav-item').forEach(item => {
        const page = item.dataset.page;
        if (page) item.addEventListener('click', () => navigateTo(page));
    });

    // Posts
    document.getElementById('createPostBtn').addEventListener('click', createPost);
    document.getElementById('searchInput').addEventListener('input', handleSearch);

    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentFilter = btn.dataset.filter;
            renderPosts();
        });
    });

    // Settings
    document.getElementById('settingsForm').addEventListener('submit', handleSettingsUpdate);

    // Modal
    document.getElementById('closeEditModal').addEventListener('click', closeEditModal);
    document.getElementById('saveEditBtn').addEventListener('click', saveEditPost);

    document.getElementById('editModal').addEventListener('click', (e) => {
        if (e.target.id === 'editModal') closeEditModal();
    });
}

// Auth Functions
function handleSignup(e) {
    e.preventDefault();
    const name = document.getElementById('signupName').value.trim();
    const email = document.getElementById('signupEmail').value.trim();
    const password = document.getElementById('signupPassword').value;

    if (!name || !email || !password) return alert("Please fill all fields!");

    const users = JSON.parse(localStorage.getItem('nexus_users')) || [];
    if (users.find(u => u.email === email)) return alert("Email already registered!");

    const newUser = {
        id: Date.now(),
        name,
        email,
        password,
        followers: 0,
        createdAt: new Date().toISOString()
    };

    users.push(newUser);
    localStorage.setItem('nexus_users', JSON.stringify(users));
    currentUser = newUser;

    localStorage.setItem('nexus_current_user', JSON.stringify(currentUser));
    showApp();
}

function handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;

    const users = JSON.parse(localStorage.getItem('nexus_users')) || [];
    const user = users.find(u => u.email === email && u.password === password);

    if (!user) return alert("Invalid credentials!");

    currentUser = user;
    localStorage.setItem('nexus_current_user', JSON.stringify(currentUser));
    showApp();
}

function handleLogout() {
    if (!confirm("Are you sure you want to logout?")) return;

    currentUser = null;
    localStorage.removeItem('nexus_current_user');

    document.getElementById('appContainer').style.display = 'none';
    document.getElementById('signupPage').classList.remove('hidden');
    document.getElementById('loginPage').classList.add('hidden');
}

function showApp() {
    document.getElementById('signupPage').classList.add('hidden');
    document.getElementById('loginPage').classList.add('hidden');
    document.getElementById('appContainer').style.display = 'block';

    updateUserUI();
    navigateTo('home');
    renderPosts();
}

function updateUserUI() {
    const initials = currentUser.name.split(' ').map(n => n[0]).join('').toUpperCase();

    document.getElementById('navAvatar').textContent = initials;
    document.getElementById('navUsername').textContent = currentUser.name;
    document.getElementById('postAvatar').textContent = initials;
    document.getElementById('profileName').textContent = currentUser.name;
    document.getElementById('profileEmail').textContent = currentUser.email;
    document.getElementById('profileAvatar').textContent = initials;

    document.getElementById('settingsName').value = currentUser.name;
    document.getElementById('settingsEmail').value = currentUser.email;
}

// Navigation
function navigateTo(page) {
    document.querySelectorAll('.sidebar-item').forEach(i => i.classList.remove('active'));
    document.querySelector(`.sidebar-item[data-page="${page}"]`)?.classList.add('active');

    document.querySelectorAll('.mobile-nav-item').forEach(i => i.classList.remove('active'));
    document.querySelector(`.mobile-nav-item[data-page="${page}"]`)?.classList.add('active');

    document.getElementById('homePage').style.display = 'none';
    document.getElementById('dashboardPage').style.display = 'none';
    document.getElementById('profilePage').style.display = 'none';
    document.getElementById('settingsPage').style.display = 'none';

    if (page === 'home') {
        document.getElementById('homePage').style.display = 'flex';
        renderPosts();
    }
    else if (page === 'dashboard') {
        document.getElementById('dashboardPage').style.display = 'block';
        renderDashboard();
    }
    else if (page === 'profile') {
        document.getElementById('profilePage').style.display = 'block';
        renderProfile();
    }
    else if (page === 'settings') {
        document.getElementById('settingsPage').style.display = 'block';
    }
}

// Create Post
function createPost() {
    const content = document.getElementById('postContent').value.trim();
    const imageUrl = document.getElementById('postImageUrl').value.trim();

    if (!content) return alert("Please write something!");

    const post = {
        id: Date.now(),
        userId: currentUser.id,
        userName: currentUser.name,
        content,
        imageUrl,
        likes: 0,
        likedBy: [],
        comments: [],
        createdAt: new Date().toISOString(),
        timestamp: Date.now()
    };

    allPosts.unshift(post);
    localStorage.setItem('nexus_posts', JSON.stringify(allPosts));

    document.getElementById('postContent').value = '';
    document.getElementById('postImageUrl').value = '';
    renderPosts();

    showNotification("Post created successfully!");
}

// Render Posts
function renderPosts() {
    const container = document.getElementById('postsContainer');
    let posts = [...allPosts];

    if (currentFilter === 'oldest') posts.sort((a, b) => a.timestamp - b.timestamp);
    else if (currentFilter === 'popular') posts.sort((a, b) => b.likes - a.likes);
    else posts.sort((a, b) => b.timestamp - a.timestamp);

    if (posts.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <h3>No Posts Yet</h3>
                <p>Be the first to share something!</p>
            </div>
        `;
        return;
    }

    container.innerHTML = posts.map(post => {
        const isLiked = post.likedBy.includes(currentUser.id);
        const isOwner = post.userId === currentUser.id;
        const initials = post.userName.split(' ').map(n => n[0]).join('').toUpperCase();
        const timeAgo = getTimeAgo(post.createdAt);

        return `
            <div class="post-card" data-post-id="${post.id}">
                <div class="post-header">
                    <div class="post-author">
                        <div class="post-author-avatar">${initials}</div>
                        <div class="post-author-info">
                            <h4>${post.userName}</h4>
                            <span>${timeAgo}</span>
                        </div>
                    </div>

                    ${isOwner ? `
                        <div class="post-menu">
                            <button class="icon-btn" onclick="editPost(${post.id})">
                                <i class="bi bi-pencil-square"></i>
                            </button>
                            <button class="icon-btn" onclick="deletePost(${post.id})">
                                <i class="bi bi-trash3-fill"></i>
                            </button>
                        </div>
                    ` : ''}
                </div>

                <div class="post-content">${escapeHtml(post.content)}</div>
                ${post.imageUrl ? `<img src="${post.imageUrl}" class="post-image">` : ''}

                <div class="post-stats">
                    ❤️ ${post.likes} ${post.likes === 1 ? 'Like' : 'Likes'}
                </div>

                <div class="post-actions-bottom">
                    <button class="post-action-btn ${isLiked ? 'liked' : ''}" onclick="toggleLike(${post.id})">
                        <i class="bi bi-heart${isLiked ? '-fill' : ''}"></i> 
                        ${isLiked ? 'Liked' : 'Like'}
                    </button>
                </div>

                <div class="post-comments">
                    ${(post.comments || [])
                .map(c => `<div class="comment"><strong>${c.userName}</strong>: ${escapeHtml(c.text)}</div>`)
                .join('')}

                    <div class="comment-input">
                        <input type="text" id="commentInput_${post.id}" placeholder="Write a comment...">
                        <button onclick="addComment(${post.id})">Comment</button>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

// ADD COMMENT (FIXED & WORKING)
function addComment(postId) {
    const input = document.getElementById(`commentInput_${postId}`);
    const text = input.value.trim();

    if (!text) return;

    const post = allPosts.find(p => p.id === postId);
    if (!post) return;

    post.comments.push({
        userId: currentUser.id,
        userName: currentUser.name,
        text,
        createdAt: new Date().toISOString()
    });

    localStorage.setItem('nexus_posts', JSON.stringify(allPosts));
    input.value = '';
    renderPosts();
}

// Like Toggle
function toggleLike(postId) {
    const post = allPosts.find(p => p.id === postId);
    if (!post) return;

    const index = post.likedBy.indexOf(currentUser.id);

    if (index > -1) {
        post.likedBy.splice(index, 1);
        post.likes--;
    } else {
        post.likedBy.push(currentUser.id);
        post.likes++;
    }

    localStorage.setItem('nexus_posts', JSON.stringify(allPosts));
    renderPosts();
}

// Edit Post
function editPost(postId) {
    const post = allPosts.find(p => p.id === postId);
    if (!post || post.userId !== currentUser.id) return;

    editingPostId = postId;
    document.getElementById('editPostContent').value = post.content;
    document.getElementById('editPostImageUrl').value = post.imageUrl;
    document.getElementById('editModal').style.display = 'flex';
}

function saveEditPost() {
    const post = allPosts.find(p => p.id === editingPostId);
    if (!post) return;

    post.content = document.getElementById('editPostContent').value.trim();
    post.imageUrl = document.getElementById('editPostImageUrl').value.trim();

    if (!post.content) return alert("Post content cannot be empty!");

    localStorage.setItem('nexus_posts', JSON.stringify(allPosts));

    closeEditModal();
    renderPosts();
    showNotification("Post updated successfully!");
}

function closeEditModal() {
    document.getElementById('editModal').style.display = 'none';
    editingPostId = null;
}

// Delete Post
function deletePost(postId) {
    if (!confirm("Are you sure you want to delete this post?")) return;

    const index = allPosts.findIndex(p => p.id === postId);
    if (index === -1) return;

    allPosts.splice(index, 1);
    localStorage.setItem('nexus_posts', JSON.stringify(allPosts));

    renderPosts();
    showNotification("Post deleted successfully!");
}

// Search
function handleSearch(e) {
    const query = e.target.value.toLowerCase().trim();
    const container = document.getElementById('postsContainer');

    if (!query) return renderPosts();

    const filtered = allPosts.filter(post =>
        post.content.toLowerCase().includes(query) ||
        post.userName.toLowerCase().includes(query)
    );

    if (filtered.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <h3>No Results Found</h3>
            </div>`;
        return;
    }

    container.innerHTML = filtered.map(post => `
        <div class="post-card">
            <h4>${post.userName}</h4>
            <p>${post.content}</p>
        </div>
    `).join('');
}

// Dashboard
function renderDashboard() {
    const userPosts = allPosts.filter(p => p.userId === currentUser.id);
    const totalLikes = userPosts.reduce((sum, p) => sum + p.likes, 0);

    document.getElementById('totalPosts').textContent = userPosts.length;
    document.getElementById('totalLikes').textContent = totalLikes;
    document.getElementById('totalFollowers').textContent = currentUser.followers;
}

// Profile
function renderProfile() {
    const userPosts = allPosts.filter(p => p.userId === currentUser.id);
    const totalLikes = userPosts.reduce((sum, post) => sum + post.likes, 0);

    document.getElementById('profilePosts').textContent = userPosts.length;
    document.getElementById('profileLikes').textContent = totalLikes;
    document.getElementById('profileFollowers').textContent = currentUser.followers;
}

// Settings
function handleSettingsUpdate(e) {
    e.preventDefault();

    const newName = document.getElementById('settingsName').value.trim();
    const newPassword = document.getElementById('settingsPassword').value;

    if (newName) currentUser.name = newName;
    if (newPassword) currentUser.password = newPassword;

    const users = JSON.parse(localStorage.getItem('nexus_users'));
    const index = users.findIndex(u => u.id === currentUser.id);

    users[index] = currentUser;

    localStorage.setItem('nexus_users', JSON.stringify(users));
    localStorage.setItem('nexus_current_user', JSON.stringify(currentUser));

    allPosts.forEach(post => {
        if (post.userId === currentUser.id) post.userName = newName;
    });

    localStorage.setItem('nexus_posts', JSON.stringify(allPosts));

    updateUserUI();
    renderPosts();

    showNotification("Settings updated successfully!");
}

// Utilities
function getTimeAgo(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const seconds = (now - date) / 1000;

    if (seconds < 60) return "Just now";
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;

    return date.toLocaleDateString();
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function showNotification(message) {
    const note = document.createElement('div');
    note.style.cssText = `
        position: fixed; top: 80px; right: 20px;
        background: var(--preprimary); color: #fff;
        padding: 15px 25px; border-radius: 12px;
        font-weight: 600; box-shadow: 0 5px 20px rgba(0,0,0,0.3);
        z-index: 10000; animation: slideIn .3s ease-out;
    `;
    note.textContent = message;
    document.body.appendChild(note);

    setTimeout(() => {
        note.style.animation = 'slideOut .3s ease-in';
        setTimeout(() => note.remove(), 300);
    }, 2500);
}

const style = document.createElement('style');
style.textContent = `
@keyframes slideIn { from { transform: translateX(200px); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
@keyframes slideOut { from { transform: translateX(0); opacity: 1; } to { transform: translateX(200px); opacity: 0; } }
`;
document.head.appendChild(style);
