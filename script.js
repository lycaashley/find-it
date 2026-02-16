// script.js - COMPLETE VERSION WITH DATABASE INTEGRATION

// Check login status on page load
document.addEventListener('DOMContentLoaded', function() {
    checkLoginStatus();
});

// Show/hide pages
function showLogin() {
    document.getElementById('loginPage').style.display = 'flex';
    document.getElementById('dashboard').style.display = 'none';
}

function showDashboard() {
    document.getElementById('loginPage').style.display = 'none';
    document.getElementById('dashboard').style.display = 'block';
    loadUserData();
    loadUserProfile();
}

// Check login status via session
function checkLoginStatus() {
    fetch('api.php?action=check_session')
        .then(response => response.json())
        .then(data => {
            if (data.logged_in) {
                // User is logged in, show dashboard with their data
                document.getElementById('navUserName').textContent = data.user.name;
                document.getElementById('navUserEmail').textContent = data.user.email;
                document.getElementById('profileName').textContent = data.user.name;
                document.getElementById('profileEmail').textContent = data.user.email;
                
                // Set avatar initials
                const initials = data.user.name.charAt(0).toUpperCase();
                document.getElementById('profileAvatar').textContent = initials;
                
                // Pre-fill profile form if data exists
                if (data.user.phone) document.getElementById('profilePhone').value = data.user.phone;
                if (data.user.address) document.getElementById('profileAddress').value = data.user.address;
                
                showDashboard();
                loadStats();
            } else {
                // Not logged in, show login page
                showLogin();
            }
        })
        .catch(error => {
            console.error('Error checking login status:', error);
            showLogin();
        });
}

// Tab switching
function showTab(tabName) {
    // Update tab buttons
    document.querySelectorAll('.tab').forEach(tab => {
        tab.classList.remove('active');
    });
    event.target.classList.add('active');
    
    // Show selected tab content
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.remove('active');
    });
    document.getElementById(tabName + 'Tab').classList.add('active');
    
    // Load data for specific tabs
    if (tabName === 'myLost') {
        loadLostItems();
    } else if (tabName === 'myFound') {
        loadFoundItems();
    }
}

// Login form submission
document.getElementById('loginForm')?.addEventListener('submit', function(e) {
    e.preventDefault();
    
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    
    if (!email || !password) {
        alert('Please enter email and password');
        return;
    }
    
    // Send login request to API
    fetch('api.php', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
            action: 'login',
            email: email,
            password: password
        })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            // Set user data from database
            document.getElementById('navUserName').textContent = data.user.name;
            document.getElementById('navUserEmail').textContent = data.user.email;
            document.getElementById('profileName').textContent = data.user.name;
            document.getElementById('profileEmail').textContent = data.user.email;
            
            // Pre-fill profile form if data exists
            if (data.user.phone) document.getElementById('profilePhone').value = data.user.phone;
            if (data.user.address) document.getElementById('profileAddress').value = data.user.address;
            
            // Set avatar initials
            const initials = data.user.name.charAt(0).toUpperCase();
            document.getElementById('profileAvatar').textContent = initials;
            
            showDashboard();
            loadStats();
        } else {
            alert('Login failed: ' + data.message);
        }
    })
    .catch(error => {
        alert('Error connecting to server');
        console.error(error);
    });
});

// Show registration form
function showRegister() {
    const loginPage = document.getElementById('loginPage');
    
    // Create registration form HTML
    const registerHtml = `
        <div class="login-container" style="background-image: url('https://static.vecteezy.com/system/resources/previews/026/226/293/non_2x/cute-school-stationery-set-hand-draw-illustration-in-a-flat-cartoon-style-notebook-pencils-rulers-washing-sharpener-paper-clips-tape-various-accessories-for-study-and-creativity-vector.jpg'); background-size: cover; background-position: center;">
            <div class="login-card">
                <div class="logo">
                    <h1>FindIt</h1>
                    <p>Create your account</p>
                </div>
                <form id="registerForm">
                    <div class="form-group">
                        <label for="regName">Full Name</label>
                        <input type="text" id="regName" placeholder="Enter your full name" required>
                    </div>
                    <div class="form-group">
                        <label for="regEmail">Email Address</label>
                        <input type="email" id="regEmail" placeholder="your@email.com" required>
                    </div>
                    <div class="form-group">
                        <label for="regPassword">Password</label>
                        <input type="password" id="regPassword" placeholder="Choose a password" required>
                    </div>
                    <div class="form-group">
                        <label for="regConfirmPassword">Confirm Password</label>
                        <input type="password" id="regConfirmPassword" placeholder="Re-enter password" required>
                    </div>
                    <button type="submit" class="btn btn-primary">Sign Up</button>
                    <div class="divider">or</div>
                    <button type="button" class="btn btn-secondary" onclick="showLogin()">Back to Login</button>
                </form>
            </div>
        </div>
    `;
    
    // Replace login page with registration form
    loginPage.innerHTML = registerHtml;
    
    // Add event listener to registration form
    document.getElementById('registerForm').addEventListener('submit', handleRegister);
}

// Handle registration with debugging
function handleRegister(e) {
    e.preventDefault();
    
    const name = document.getElementById('regName').value;
    const email = document.getElementById('regEmail').value;
    const password = document.getElementById('regPassword').value;
    const confirmPassword = document.getElementById('regConfirmPassword').value;
    
    // Validation
    if (password !== confirmPassword) {
        alert('Passwords do not match!');
        return;
    }
    
    if (password.length < 6) {
        alert('Password must be at least 6 characters long');
        return;
    }
    
    console.log('Sending registration data:', { name, email });
    
    // Send registration to API - USE FULL PATH
    fetch('/find_it/api.php', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
            action: 'register',
            name: name,
            email: email,
            password: password
        })
    })
    .then(response => {
        console.log('Response status:', response.status);
        return response.json();
    })
    .then(data => {
        console.log('Response data:', data);
        if (data.success) {
            alert('Registration successful! Please login with your email and password.');
            // Go back to login page
            location.href = '/find_it/index.html';
        } else {
            alert('Registration failed: ' + data.message);
        }
    })
    .catch(error => {
        console.error('Fetch error:', error);
        alert('Error connecting to server. Check console for details.');
    });
}

// Logout function
function logout() {
    fetch('api.php', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
            action: 'logout'
        })
    })
    .then(response => response.json())
    .then(data => {
        showLogin();
    })
    .catch(error => {
        console.error('Logout error:', error);
        showLogin();
    });
}

// Load user data
function loadUserData() {
    loadStats();
}

// Load statistics from database
function loadStats() {
    fetch('api.php?action=get_stats')
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                document.getElementById('lostCount').textContent = data.stats.lost;
                document.getElementById('foundCount').textContent = data.stats.found;
            }
        })
        .catch(error => console.error('Error loading stats:', error));
}

// Load user profile data
function loadUserProfile() {
    fetch('api.php?action=get_user')
        .then(response => response.json())
        .then(data => {
            if (data.success && data.user) {
                document.getElementById('profileFullName').value = data.user.name || '';
                document.getElementById('profilePhone').value = data.user.phone || '';
                document.getElementById('profileAddress').value = data.user.address || '';
            }
        })
        .catch(error => console.error('Error loading profile:', error));
}

// Load lost items from database
function loadLostItems() {
    fetch('api.php?action=get_my_lost')
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                displayItems('lostItemsList', data.items);
            }
        })
        .catch(error => console.error('Error loading lost items:', error));
}

// Load found items from database
function loadFoundItems() {
    fetch('api.php?action=get_my_found')
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                displayItems('foundItemsList', data.items);
            }
        })
        .catch(error => console.error('Error loading found items:', error));
}

// Display items in grid
function displayItems(containerId, items) {
    const container = document.getElementById(containerId);
    if (!container) return;
    
    if (!items || items.length === 0) {
        container.innerHTML = '<p class="no-items">No items to display</p>';
        return;
    }
    
    let html = '';
    items.forEach(item => {
        // Handle both lost and found item structures
        const itemName = item.item_name || item.name;
        const itemCategory = item.category;
        const itemLocation = item.location;
        const itemDate = item.date_lost || item.date_found || item.created_at;
        const itemStatus = item.status || 'active';
        
        html += `
            <div class="item-card">
                <h4>${itemName}</h4>
                <p class="item-category">${itemCategory}</p>
                <p class="item-detail">📍 ${itemLocation}</p>
                <p class="item-detail">📅 ${itemDate}</p>
                <p class="item-status">Status: ${itemStatus}</p>
            </div>
        `;
    });
    
    container.innerHTML = html;
}

// Lost item form submission
document.getElementById('lostItemForm')?.addEventListener('submit', function(e) {
    e.preventDefault();
    
    const formData = new URLSearchParams({
        action: 'report_lost',
        item_name: document.getElementById('lostItemName').value,
        category: document.getElementById('lostCategory').value,
        date_lost: document.getElementById('lostDate').value,
        location: document.getElementById('lostLocation').value,
        description: document.getElementById('lostDescription').value,
        contact_number: document.getElementById('lostContact').value
    });
    
    fetch('api.php', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: formData
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            alert('Lost item reported successfully!');
            e.target.reset();
            showTab('myLost');
            loadLostItems();
            loadStats();
        } else {
            alert('Error: ' + data.message);
        }
    })
    .catch(error => {
        alert('Error connecting to server');
        console.error(error);
    });
});

// Found item form submission
document.getElementById('foundItemForm')?.addEventListener('submit', function(e) {
    e.preventDefault();
    
    const formData = new URLSearchParams({
        action: 'report_found',
        item_name: document.getElementById('foundItemName').value,
        category: document.getElementById('foundCategory').value,
        date_found: document.getElementById('foundDate').value,
        location: document.getElementById('foundLocation').value,
        description: document.getElementById('foundDescription').value,
        contact_number: document.getElementById('foundContact').value
    });
    
    fetch('api.php', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: formData
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            alert('Found item reported successfully!');
            e.target.reset();
            showTab('myFound');
            loadFoundItems();
            loadStats();
        } else {
            alert('Error: ' + data.message);
        }
    })
    .catch(error => {
        alert('Error connecting to server');
        console.error(error);
    });
});

// Profile form submission
document.getElementById('profileForm')?.addEventListener('submit', function(e) {
    e.preventDefault();
    
    const fullName = document.getElementById('profileFullName').value;
    const phone = document.getElementById('profilePhone').value;
    const address = document.getElementById('profileAddress').value;
    
    const formData = new URLSearchParams({
        action: 'update_profile',
        name: fullName,
        phone: phone,
        address: address
    });
    
    fetch('api.php', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: formData
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            alert('Profile updated successfully!');
            
            // Update displayed name
            document.getElementById('navUserName').textContent = fullName;
            document.getElementById('profileName').textContent = fullName;
            
            // Update avatar initials
            const initials = fullName.split(' ').map(n => n[0]).join('').toUpperCase();
            document.getElementById('profileAvatar').textContent = initials;
        } else {
            alert('Error: ' + data.message);
        }
    })
    .catch(error => {
        alert('Error connecting to server');
        console.error(error);
    });
});