class SongChooserApp {
    constructor() {
        this.token = localStorage.getItem('token');
        this.userRole = localStorage.getItem('userRole');
        this.categoryTypes = [];
        this.categories = [];
        this.songs = [];
        this.init();
    }

    init() {
        this.initTheme();
        this.bindEvents();
        // Always show main app, but hide admin features if not logged in
        this.showMainApp();
    }

    initTheme() {
        const savedTheme = localStorage.getItem('theme') || 'light';
        document.documentElement.setAttribute('data-theme', savedTheme);
        this.updateThemeIcon(savedTheme);
    }

    toggleTheme() {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
        this.updateThemeIcon(newTheme);
    }

    updateThemeIcon(theme) {
        const themeToggle = document.getElementById('themeToggle');
        if (themeToggle) {
            const icon = themeToggle.querySelector('i');
            icon.className = theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
        }
    }

    bindEvents() {
        // Login
        document.getElementById('login').addEventListener('submit', (e) => this.handleLogin(e));
        document.getElementById('logout').addEventListener('click', () => this.handleLogout());
        document.getElementById('adminLogin').addEventListener('click', () => this.showLogin());

        // Theme toggle
        document.getElementById('themeToggle').addEventListener('click', () => this.toggleTheme());

        // Navigation
        document.getElementById('songsTab').addEventListener('click', () => this.showSongsView());
        document.getElementById('adminTab').addEventListener('click', () => this.showAdminView());

        // Admin forms
        document.getElementById('categoryTypeForm').addEventListener('submit', (e) => this.handleAddCategoryType(e));
        document.getElementById('categoryForm').addEventListener('submit', (e) => this.handleAddCategory(e));
        document.getElementById('songForm').addEventListener('submit', (e) => this.handleAddSong(e));

        // Back button
        document.getElementById('backToSongs').addEventListener('click', () => this.showAllSongs());
    }

    async handleLogin(e) {
        e.preventDefault();
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;

        try {
            const response = await fetch('/api/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password })
            });

            if (response.ok) {
                const data = await response.json();
                this.token = data.token;
                this.userRole = data.role;
                localStorage.setItem('token', this.token);
                localStorage.setItem('userRole', this.userRole);
                this.showMainApp();
            } else {
                alert('Invalid credentials');
            }
        } catch (error) {
            alert('Login failed');
        }
    }

    handleLogout() {
        this.token = null;
        this.userRole = null;
        localStorage.removeItem('token');
        localStorage.removeItem('userRole');
        this.showMainApp(); // Stay on main app but hide admin features
    }

    showLogin() {
        document.getElementById('loginForm').style.display = 'block';
        document.getElementById('mainApp').style.display = 'none';
    }

    showMainApp() {
        document.getElementById('loginForm').style.display = 'none';
        document.getElementById('mainApp').style.display = 'block';
        
        // Show/hide admin elements based on login status
        if (this.token && this.userRole === 'admin') {
            document.getElementById('userRole').style.display = 'inline-block';
            document.getElementById('userRole').textContent = `${this.userRole.toUpperCase()}`;
            document.getElementById('adminTab').style.display = 'inline-block';
            document.getElementById('adminLogin').style.display = 'none';
            document.getElementById('logout').style.display = 'inline-block';
            this.loadCategoryTypes();
            this.loadCategories();
        } else {
            document.getElementById('userRole').style.display = 'none';
            document.getElementById('adminTab').style.display = 'none';
            document.getElementById('adminLogin').style.display = 'inline-block';
            document.getElementById('logout').style.display = 'none';
        }
        
        // Update theme icon after main app is shown
        const currentTheme = document.documentElement.getAttribute('data-theme');
        this.updateThemeIcon(currentTheme);
        
        // Load songs for everyone
        this.loadSongs();
        this.showSongsView();
    }

    showSongsView() {
        document.getElementById('songsView').style.display = 'block';
        document.getElementById('adminView').style.display = 'none';
        document.getElementById('songsTab').classList.add('active');
        document.getElementById('adminTab').classList.remove('active');
        this.showAllSongs();
    }

    showAdminView() {
        document.getElementById('songsView').style.display = 'none';
        document.getElementById('adminView').style.display = 'block';
        document.getElementById('songsTab').classList.remove('active');
        document.getElementById('adminTab').classList.add('active');
        this.renderCategoryTypes();
        this.renderCategories();
        this.renderAdminSongs();
        this.populateCategoryTypeDropdown();
        this.renderCategoriesCheckboxes();
    }

    async apiCall(url, options = {}) {
        const defaultOptions = {
            headers: {
                'Authorization': `Bearer ${this.token}`,
                'Content-Type': 'application/json'
            }
        };
        
        return fetch(url, { ...defaultOptions, ...options });
    }

    async publicApiCall(url, options = {}) {
        const defaultOptions = {
            headers: {
                'Content-Type': 'application/json'
            }
        };
        
        return fetch(url, { ...defaultOptions, ...options });
    } 
   async loadCategories() {
        try {
            const response = await this.apiCall('/api/categories');
            this.categories = await response.json();
        } catch (error) {
            console.error('Failed to load categories:', error);
        }
    }

    async loadSongs() {
        try {
            const response = await this.publicApiCall('/api/songs');
            this.songs = await response.json();
            this.renderSongs(this.songs);
        } catch (error) {
            console.error('Failed to load songs:', error);
        }
    }

    renderSongs(songs) {
        const container = document.getElementById('songsList');
        container.innerHTML = '';

        if (songs.length === 0) {
            container.innerHTML = '<div class="no-songs"><i class="fas fa-music"></i><p>No songs found</p></div>';
            return;
        }

        songs.forEach(song => {
            const songCard = document.createElement('div');
            songCard.className = 'song-card';
            songCard.onclick = () => this.showSimilarSongs(song.id);

            // Render categories dynamically
            let categoriesHtml = '';
            if (song.categories) {
                Object.keys(song.categories).forEach(type => {
                    song.categories[type].forEach(categoryName => {
                        const cssClass = type.toLowerCase().replace(/[^a-z0-9]/g, '_');
                        categoriesHtml += `<span class="category-tag ${cssClass}">${categoryName}</span>`;
                    });
                });
            }

            songCard.innerHTML = `
                <div class="song-title">
                    <i class="fas fa-music"></i>
                    ${song.title}
                </div>
                <div class="song-categories">
                    ${categoriesHtml}
                </div>
            `;

            container.appendChild(songCard);
        });
    }

    async showSimilarSongs(songId) {
        try {
            const response = await this.publicApiCall(`/api/songs/${songId}/similar`);
            const similarSongs = await response.json();
            
            document.getElementById('songsList').style.display = 'none';
            document.getElementById('similarSongs').style.display = 'block';
            
            const container = document.getElementById('similarSongsList');
            container.innerHTML = '';

            if (similarSongs.length === 0) {
                container.innerHTML = '<p>No similar songs found.</p>';
                return;
            }

            similarSongs.forEach(song => {
                const songCard = document.createElement('div');
                songCard.className = 'song-card';

                // Render categories dynamically
                let categoriesHtml = '';
                if (song.categories) {
                    Object.keys(song.categories).forEach(type => {
                        song.categories[type].forEach(categoryName => {
                            const cssClass = type.toLowerCase().replace(/[^a-z0-9]/g, '_');
                            categoriesHtml += `<span class="category-tag ${cssClass}">${categoryName}</span>`;
                        });
                    });
                }

                songCard.innerHTML = `
                    <div class="song-title">
                        <i class="fas fa-music"></i>
                        ${song.title}
                    </div>
                    <div class="song-categories">
                        ${categoriesHtml}
                    </div>
                `;

                container.appendChild(songCard);
            });
        } catch (error) {
            console.error('Failed to load similar songs:', error);
        }
    }

    showAllSongs() {
        document.getElementById('songsList').style.display = 'block';
        document.getElementById('similarSongs').style.display = 'none';
    }

    async handleAddCategory(e) {
        e.preventDefault();
        const name = document.getElementById('categoryName').value;
        const type_id = document.getElementById('categoryType').value;

        try {
            const response = await this.apiCall('/api/categories', {
                method: 'POST',
                body: JSON.stringify({ name, type_id })
            });

            if (response.ok) {
                document.getElementById('categoryForm').reset();
                this.loadCategories();
                this.renderCategories();
                this.renderCategoriesCheckboxes();
            } else {
                alert('Failed to add category');
            }
        } catch (error) {
            alert('Failed to add category');
        }
    }

    async handleAddSong(e) {
        e.preventDefault();
        const title = document.getElementById('songTitle').value;
        
        // Get selected categories
        const checkboxes = document.querySelectorAll('#categoriesCheckboxes input[type="checkbox"]:checked');
        const category_ids = Array.from(checkboxes).map(cb => parseInt(cb.value));

        try {
            const response = await this.apiCall('/api/songs', {
                method: 'POST',
                body: JSON.stringify({ title, category_ids })
            });

            if (response.ok) {
                document.getElementById('songForm').reset();
                // Uncheck all checkboxes
                document.querySelectorAll('#categoriesCheckboxes input[type="checkbox"]').forEach(cb => cb.checked = false);
                this.loadSongs();
                this.renderAdminSongs();
            } else {
                alert('Failed to add song');
            }
        } catch (error) {
            alert('Failed to add song');
        }
    }

    renderCategories() {
        const container = document.getElementById('categoriesList');
        container.innerHTML = '';

        if (this.categories.length === 0) {
            container.innerHTML = '<div class="no-items"><i class="fas fa-tags"></i><p>No categories yet</p></div>';
            return;
        }

        this.categories.forEach(category => {
            const categoryItem = document.createElement('div');
            categoryItem.className = 'category-item';
            categoryItem.innerHTML = `
                <span><i class="fas fa-tag"></i> ${category.name} <small>(${category.type_name})</small></span>
                <button class="delete-btn" onclick="app.deleteCategory(${category.id})">
                    <i class="fas fa-trash"></i> Delete
                </button>
            `;
            container.appendChild(categoryItem);
        });
    }

    renderAdminSongs() {
        const container = document.getElementById('adminSongsList');
        container.innerHTML = '';

        if (this.songs.length === 0) {
            container.innerHTML = '<div class="no-items"><i class="fas fa-music"></i><p>No songs yet</p></div>';
            return;
        }

        this.songs.forEach(song => {
            const songItem = document.createElement('div');
            songItem.className = 'admin-song-item';
            songItem.innerHTML = `
                <span><i class="fas fa-music"></i> ${song.title}</span>
                <button class="delete-btn" onclick="app.deleteSong(${song.id})">
                    <i class="fas fa-trash"></i> Delete
                </button>
            `;
            container.appendChild(songItem);
        });
    }



    async deleteCategory(id) {
        if (!confirm('Are you sure you want to delete this category?')) return;

        try {
            const response = await this.apiCall(`/api/categories/${id}`, {
                method: 'DELETE'
            });

            if (response.ok) {
                this.loadCategories();
                this.renderCategories();
                this.renderCategoriesCheckboxes();
            } else {
                alert('Failed to delete category');
            }
        } catch (error) {
            alert('Failed to delete category');
        }
    }

    async deleteSong(id) {
        if (!confirm('Are you sure you want to delete this song?')) return;

        try {
            const response = await this.apiCall(`/api/songs/${id}`, {
                method: 'DELETE'
            });

            if (response.ok) {
                this.loadSongs();
                this.renderAdminSongs();
            } else {
                alert('Failed to delete song');
            }
        } catch (error) {
            alert('Failed to delete song');
        }
    }

    async loadCategoryTypes() {
        try {
            const response = await this.apiCall('/api/category-types');
            this.categoryTypes = await response.json();
        } catch (error) {
            console.error('Failed to load category types:', error);
        }
    }

    async handleAddCategoryType(e) {
        e.preventDefault();
        const name = document.getElementById('categoryTypeName').value;

        try {
            const response = await this.apiCall('/api/category-types', {
                method: 'POST',
                body: JSON.stringify({ name })
            });

            if (response.ok) {
                document.getElementById('categoryTypeForm').reset();
                this.loadCategoryTypes();
                this.renderCategoryTypes();
                this.populateCategoryTypeDropdown();
            } else {
                alert('Failed to add category type');
            }
        } catch (error) {
            alert('Failed to add category type');
        }
    }

    renderCategoryTypes() {
        const container = document.getElementById('categoryTypesList');
        container.innerHTML = '';

        if (this.categoryTypes.length === 0) {
            container.innerHTML = '<div class="no-items"><i class="fas fa-layer-group"></i><p>No category types yet</p></div>';
            return;
        }

        this.categoryTypes.forEach(type => {
            const typeItem = document.createElement('div');
            typeItem.className = 'category-item';
            typeItem.innerHTML = `
                <span><i class="fas fa-layer-group"></i> ${type.name}</span>
                <div>
                    <button class="edit-btn" onclick="app.editCategoryType(${type.id}, '${type.name}')">
                        <i class="fas fa-edit"></i> Edit
                    </button>
                    <button class="delete-btn" onclick="app.deleteCategoryType(${type.id})">
                        <i class="fas fa-trash"></i> Delete
                    </button>
                </div>
            `;
            container.appendChild(typeItem);
        });
    }

    populateCategoryTypeDropdown() {
        const select = document.getElementById('categoryType');
        select.innerHTML = '<option value="">Select Category Type</option>';

        this.categoryTypes.forEach(type => {
            const option = document.createElement('option');
            option.value = type.id;
            option.textContent = type.name;
            select.appendChild(option);
        });
    }

    renderCategoriesCheckboxes() {
        const container = document.getElementById('categoriesCheckboxes');
        container.innerHTML = '';

        if (this.categories.length === 0) {
            container.innerHTML = '<p>No categories available. Create category types and categories first.</p>';
            return;
        }

        // Group categories by type
        const groupedCategories = {};
        this.categories.forEach(category => {
            if (!groupedCategories[category.type_name]) {
                groupedCategories[category.type_name] = [];
            }
            groupedCategories[category.type_name].push(category);
        });

        Object.keys(groupedCategories).forEach(typeName => {
            groupedCategories[typeName].forEach(category => {
                const checkboxItem = document.createElement('div');
                checkboxItem.className = 'checkbox-item';
                checkboxItem.innerHTML = `
                    <input type="checkbox" id="cat_${category.id}" value="${category.id}">
                    <label for="cat_${category.id}">
                        ${category.name}
                        <div class="category-type-label">${typeName}</div>
                    </label>
                `;
                container.appendChild(checkboxItem);
            });
        });
    }

    async editCategoryType(id, currentName) {
        const newName = prompt('Enter new category type name:', currentName);
        if (!newName || newName === currentName) return;

        try {
            const response = await this.apiCall(`/api/category-types/${id}`, {
                method: 'PUT',
                body: JSON.stringify({ name: newName })
            });

            if (response.ok) {
                this.loadCategoryTypes();
                this.renderCategoryTypes();
                this.populateCategoryTypeDropdown();
            } else {
                alert('Failed to update category type');
            }
        } catch (error) {
            alert('Failed to update category type');
        }
    }

    async deleteCategoryType(id) {
        if (!confirm('Are you sure you want to delete this category type? This will also delete all categories of this type.')) return;

        try {
            const response = await this.apiCall(`/api/category-types/${id}`, {
                method: 'DELETE'
            });

            if (response.ok) {
                this.loadCategoryTypes();
                this.loadCategories();
                this.renderCategoryTypes();
                this.renderCategories();
                this.populateCategoryTypeDropdown();
                this.renderCategoriesCheckboxes();
            } else {
                alert('Failed to delete category type');
            }
        } catch (error) {
            alert('Failed to delete category type');
        }
    }
}

// Initialize the app
const app = new SongChooserApp();