// Mock Data
const mockData = {
    users: {
        coordinator1: {
            id: 'coord1',
            name: 'Sarah Johnson',
            role: 'coordinator',
            email: 'sarah.johnson@crisishelp.org',
            organization: 'Global Relief Network',
            cases: ['case1', 'case2']
        },
        volunteer1: {
            id: 'vol1',
            name: 'James Chen',
            role: 'volunteer',
            email: 'james.chen@email.com',
            skills: ['first-aid', 'logistics'],
            availability: 'weekends',
            cases: ['case1']
        },
        donor1: {
            id: 'donor1',
            name: 'Emma Rodriguez',
            role: 'donor',
            email: 'emma@email.com',
            totalDonated: 5000,
            donations: ['donation1', 'donation2']
        }
    },
    cases: [
        {
            id: 'case1',
            title: 'Clean Water Project -Kwahu Community',
            location: 'Kwahu, Ghana',
            status: 'active',
            category: 'water',
            description: 'The community of Kwahu has been facing severe water shortage. The local Compassion center serves 200+ children who need clean water for drinking and sanitation.',
            urgency: 'critical',
            fundGoal: 15000,
            fundRaised: 7500,
            volunteersNeeded: 20,
            volunteersAssigned: 8,
            image: 'https://images.unsplash.com/photo-1541976590-713941681591?w=600&h=400&fit=crop',
            updatedAt: '2024-02-15'
        },
        {
            id: 'case2',
            title: 'Malnutrition Treatment for Children',
            location: 'Accra, Ghana',
            status: 'active',
            category: 'malnutrition',
            description: 'Several children at the Compassion center have been diagnosed with severe malnutrition. They need immediate nutritional support and medical care.',
            urgency: 'critical',
            fundGoal: 8000,
            fundRaised: 3200,
            volunteersNeeded: 15,
            volunteersAssigned: 10,
            image: 'https://images.unsplash.com/photo-1599058945522-28d584b6f0ff?w=600&h=400&fit=crop',
            updatedAt: '2024-02-14'
        },
        {
            id: 'case3',
            title: 'Disease Outbreak Response',
            location: 'Kumasi, Ghana',
            status: 'active',
            category: 'disease',
            description: 'A disease outbreak in the community is affecting many families. Medical supplies and emergency healthcare are urgently needed.',
            urgency: 'high',
            fundGoal: 25000,
            fundRaised: 18000,
            volunteersNeeded: 30,
            volunteersAssigned: 22,
            image: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=600&h=400&fit=crop',
            updatedAt: '2024-02-13'
        }
    ],
    donations: [
        { id: 'donation1', caseId: 'case1', amount: 2500, donorId: 'donor1', date: '2024-02-10', status: 'completed' },
        { id: 'donation2', caseId: 'case1', amount: 2500, donorId: 'donor1', date: '2024-02-05', status: 'completed' }
    ]
};

// Simulated Authentication
class AuthManager {
    constructor() {
        this.currentUser = null;
        this.loadUserFromStorage();
    }

    login(email, password) {
        // Simulate login - in production, this would call an API
        const users = Object.values(mockData.users);
        const user = users.find(u => u.email === email);
        
        if (user && password === 'password') {
            this.currentUser = user;
            this.saveUserToStorage(user);
            return { success: true, user };
        }
        
        return { success: false, message: 'Invalid credentials' };
    }

    logout() {
        this.currentUser = null;
        localStorage.removeItem('currentUser');
        window.location.href = 'index.html';
    }

    register(data) {
        const newUser = {
            id: 'user_' + Date.now(),
            email: data.email,
            name: data.name,
            role: data.role,
            ...data
        };
        
        mockData.users[newUser.id] = newUser;
        this.currentUser = newUser;
        this.saveUserToStorage(newUser);
        return { success: true, user: newUser };
    }

    isLoggedIn() {
        return this.currentUser !== null;
    }

    getCurrentUser() {
        return this.currentUser;
    }

    saveUserToStorage(user) {
        localStorage.setItem('currentUser', JSON.stringify(user));
    }

    loadUserFromStorage() {
        const stored = localStorage.getItem('currentUser');
        if (stored) {
            this.currentUser = JSON.parse(stored);
        }
    }
}

// Initialize Auth Manager
const auth = new AuthManager();

// Navigation Update on Load
function updateNavigation() {
    const navMenu = document.querySelector('.navbar-menu');
    if (!navMenu) return;

    if (auth.isLoggedIn()) {
        const user = auth.getCurrentUser();
        const existingLogin = navMenu.querySelector('.btn-primary');
        
        if (existingLogin) {
            existingLogin.textContent = `${user.name} (${user.role})`;
            existingLogin.href = `dashboard-${user.role}.html`;
        }
        
        // Add logout link
        const logoutLink = document.createElement('li');
        logoutLink.innerHTML = '<a href="#" class="logout-link">Log Out</a>';
        logoutLink.addEventListener('click', (e) => {
            e.preventDefault();
            auth.logout();
        });
        navMenu.appendChild(logoutLink);
    }
}

// Form Handling
function handleFormSubmit(formId, onSuccess) {
    const form = document.getElementById(formId);
    if (!form) return;

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const formData = new FormData(form);
        const data = Object.fromEntries(formData);
        
        if (onSuccess) {
            onSuccess(data);
        }
    });
}

// Case Card Component
function createCaseCard(caseData) {
    const fundPercentage = (caseData.fundRaised / caseData.fundGoal) * 100;
    const volunteerPercentage = (caseData.volunteersAssigned / caseData.volunteersNeeded) * 100;

    return `
        <div class="card case-card">
            <img src="${caseData.image}" alt="${caseData.title}" class="case-image">
            <div class="case-content">
                <div class="case-header">
                    <h3>${caseData.title}</h3>
                    <span class="urgency-badge urgency-${caseData.urgency}">${caseData.urgency.toUpperCase()}</span>
                </div>
                <p class="case-location">📍 ${caseData.location}</p>
                <p class="case-description">${caseData.description}</p>
                
                <div class="progress-section">
                    <div class="progress-item">
                        <label>Funding Progress</label>
                        <div class="progress-bar">
                            <div class="progress-fill" style="width: ${fundPercentage}%"></div>
                        </div>
                        <span>$${caseData.fundRaised.toLocaleString()} / $${caseData.fundGoal.toLocaleString()}</span>
                    </div>
                    
                    <div class="progress-item">
                        <label>Volunteer Progress</label>
                        <div class="progress-bar">
                            <div class="progress-fill" style="width: ${volunteerPercentage}%"></div>
                        </div>
                        <span>${caseData.volunteersAssigned} / ${caseData.volunteersNeeded} volunteers</span>
                    </div>
                </div>
                
                <div class="case-actions">
                    <a href="case-detail.html?id=${caseData.id}" class="btn btn-primary">View Details</a>
                    <button class="btn btn-secondary" onclick="window.location.href='register-volunteer.html'">Volunteer</button>
                </div>
            </div>
        </div>
    `;
}

// Render Cases
function renderCases(containerId, casesList = mockData.cases) {
    const container = document.getElementById(containerId);
    if (!container) return;

    container.innerHTML = casesList.map(caseData => createCaseCard(caseData)).join('');
}

// Utility Functions
function getQueryParam(param) {
    const params = new URLSearchParams(window.location.search);
    return params.get(param);
}

function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    document.body.appendChild(notification);

    setTimeout(() => {
        notification.classList.add('show');
    }, 100);

    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Initialize on Page Load
document.addEventListener('DOMContentLoaded', () => {
    updateNavigation();
});

// Notification Styles (add to document)
const notificationStyle = document.createElement('style');
notificationStyle.textContent = `
    .notification {
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 16px 24px;
        border-radius: 8px;
        z-index: 1000;
        opacity: 0;
        transform: translateX(400px);
        transition: all 0.3s ease;
    }
    
    .notification.show {
        opacity: 1;
        transform: translateX(0);
    }
    
    .notification-success {
        background-color: #10B981;
        color: white;
    }
    
    .notification-error {
        background-color: #EF4444;
        color: white;
    }
    
    .urgency-badge {
        display: inline-block;
        padding: 4px 12px;
        border-radius: 4px;
        font-size: 0.875rem;
        font-weight: 600;
    }
    
    .urgency-critical {
        background-color: rgba(239, 68, 68, 0.2);
        color: #EF4444;
    }
    
    .urgency-high {
        background-color: rgba(245, 158, 11, 0.2);
        color: #F59E0B;
    }
    
    .urgency-medium {
        background-color: rgba(16, 185, 129, 0.2);
        color: #10B981;
    }
    
    .case-card {
        overflow: hidden;
        display: flex;
        flex-direction: column;
        height: 100%;
    }
    
    .case-image {
        width: 100%;
        height: 200px;
        object-fit: cover;
    }
    
    .case-content {
        padding: 20px;
        flex: 1;
        display: flex;
        flex-direction: column;
    }
    
    .case-header {
        display: flex;
        justify-content: space-between;
        align-items: start;
        gap: 12px;
        margin-bottom: 12px;
    }
    
    .case-header h3 {
        margin: 0;
    }
    
    .case-location {
        color: #D1D5DB;
        margin-bottom: 12px;
    }
    
    .case-description {
        flex: 1;
        margin-bottom: 20px;
    }
    
    .progress-section {
        margin: 20px 0;
        padding-top: 20px;
        border-top: 1px solid var(--border);
    }
    
    .progress-item {
        margin-bottom: 16px;
    }
    
    .progress-item label {
        display: block;
        margin-bottom: 8px;
        font-weight: 600;
        color: #F3F4F6;
    }
    
    .progress-bar {
        width: 100%;
        height: 8px;
        background-color: var(--surface-light);
        border-radius: 4px;
        overflow: hidden;
        margin-bottom: 8px;
    }
    
    .progress-fill {
        height: 100%;
        background-color: var(--primary);
        transition: width 0.3s ease;
    }
    
    .progress-item span {
        font-size: 0.875rem;
        color: var(--text-secondary);
    }
    
    .case-actions {
        display: flex;
        gap: 12px;
        margin-top: auto;
    }
    
    .case-actions a,
    .case-actions button {
        flex: 1;
        text-align: center;
    }
`;
document.head.appendChild(notificationStyle);

// ============================================
// MESSAGING SYSTEM
// ============================================

// Message data structure
const messagingData = {
    // Current logged in user (simulated)
    currentUser: {
        id: 'donor1',
        name: 'Emma Rodriguez',
        role: 'donor' // can be: 'admin', 'coordinator', 'volunteer', 'donor'
    },
    
    // All messages organized by case ID
    messages: {
        'case1': [
            {
                id: 'msg1',
                caseId: 'case1',
                subject: 'Question about water project budget',
                body: 'Hi, I would like to know how the funds will be allocated for the water filtration system?',
                senderId: 'donor1',
                senderName: 'Emma Rodriguez',
                senderRole: 'donor',
                recipientId: 'coord1',
                timestamp: '2024-02-15T10:30:00',
                isRead: true,
                archived: false,
                attachments: []
            },
            {
                id: 'msg2',
                caseId: 'case1',
                subject: 'Re: Question about water project budget',
                body: 'Thank you for your donation! The funds will be allocated as follows: 60% for filtration system, 25% for pipes and tanks, 15% for installation labor.',
                senderId: 'coord1',
                senderName: 'Sarah Johnson',
                senderRole: 'coordinator',
                recipientId: 'donor1',
                timestamp: '2024-02-15T14:22:00',
                isRead: true,
                archived: false,
                attachments: []
            },
            {
                id: 'msg3',
                caseId: 'case1',
                subject: 'Volunteer coordination meeting',
                body: 'We need volunteers for the installation this weekend. Please confirm your availability.',
                senderId: 'coord1',
                senderName: 'Sarah Johnson',
                senderRole: 'coordinator',
                recipientId: 'vol1',
                timestamp: '2024-02-16T09:00:00',
                isRead: false,
                archived: false,
                attachments: []
            }
        ],
        'case2': [
            {
                id: 'msg4',
                caseId: 'case2',
                subject: 'Malnutrition case update',
                body: 'We have admitted 15 children to the nutrition program. Need additional volunteers for feeding schedule.',
                senderId: 'coord1',
                senderName: 'Sarah Johnson',
                senderRole: 'coordinator',
                recipientId: 'vol1',
                timestamp: '2024-02-14T11:00:00',
                isRead: true,
                archived: false,
                attachments: []
            }
        ]
    },
    
    // Track which users have donated to which cases
    donations: {
        'donor1': ['case1', 'case2']
    },
    
    // Track which volunteers have offered help to which cases
    volunteerCases: {
        'vol1': ['case1']
    },
    
    // Admin can disable messaging for users
    suspendedUsers: []
};

// Get messages for current user
function getInboxMessages() {
    const user = messagingData.currentUser;
    const allMessages = [];
    
    Object.values(messagingData.messages).forEach(caseMessages => {
        caseMessages.forEach(msg => {
            if (msg.recipientId === user.id && !msg.archived) {
                allMessages.push(msg);
            }
        });
    });
    
    return allMessages.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
}

// Get sent messages
function getSentMessages() {
    const user = messagingData.currentUser;
    const allMessages = [];
    
    Object.values(messagingData.messages).forEach(caseMessages => {
        caseMessages.forEach(msg => {
            if (msg.senderId === user.id) {
                allMessages.push(msg);
            }
        });
    });
    
    return allMessages.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
}

// Get archived messages
function getArchivedMessages() {
    const user = messagingData.currentUser;
    const allMessages = [];
    
    Object.values(messagingData.messages).forEach(caseMessages => {
        caseMessages.forEach(msg => {
            if ((msg.recipientId === user.id || msg.senderId === user.id) && msg.archived) {
                allMessages.push(msg);
            }
        });
    });
    
    return allMessages.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
}

// Get unread message count
function getUnreadCount() {
    const user = messagingData.currentUser;
    let count = 0;
    
    Object.values(messagingData.messages).forEach(caseMessages => {
        caseMessages.forEach(msg => {
            if (msg.recipientId === user.id && !msg.isRead && !msg.archived) {
                count++;
            }
        });
    });
    
    return count;
}

// Check if user can message (role-based permissions)
function canMessage(recipientRole, caseId) {
    const user = messagingData.currentUser;
    
    // Admin can message anyone
    if (user.role === 'admin') return true;
    
    // Check if user is suspended
    if (messagingData.suspendedUsers.includes(user.id)) return false;
    
    // Donor can only message coordinator of cases they donated to or are asking about
    if (user.role === 'donor') {
        if (recipientRole === 'coordinator') {
            return messagingData.donations[user.id]?.includes(caseId) || true; // Allow asking question
        }
        return false;
    }
    
    // Volunteer can only message coordinator of cases they offered help on
    if (user.role === 'volunteer') {
        if (recipientRole === 'coordinator') {
            return messagingData.volunteerCases[user.id]?.includes(caseId);
        }
        return false;
    }
    
    // Coordinator can message donors and volunteers on their cases
    if (user.role === 'coordinator') {
        return recipientRole === 'donor' || recipientRole === 'volunteer';
    }
    
    return false;
}

// Send a new message
function sendMessage(caseId, subject, body, recipientId) {
    const user = messagingData.currentUser;
    
    const newMessage = {
        id: 'msg' + Date.now(),
        caseId: caseId,
        subject: subject,
        body: body,
        senderId: user.id,
        senderName: user.name,
        senderRole: user.role,
        recipientId: recipientId,
        timestamp: new Date().toISOString(),
        isRead: false,
        archived: false,
        attachments: []
    };
    
    if (!messagingData.messages[caseId]) {
        messagingData.messages[caseId] = [];
    }
    
    messagingData.messages[caseId].push(newMessage);
    
    return newMessage;
}

// Mark message as read
function markAsRead(messageId) {
    Object.values(messagingData.messages).forEach(caseMessages => {
        caseMessages.forEach(msg => {
            if (msg.id === messageId) {
                msg.isRead = true;
            }
        });
    });
}

// Archive message
function archiveMessage(messageId) {
    Object.values(messagingData.messages).forEach(caseMessages => {
        caseMessages.forEach(msg => {
            if (msg.id === messageId) {
                msg.archived = true;
            }
        });
    });
}

// Get case details for display
function getCaseDetails(caseId) {
    const cases = [
        { id: 'case1', title: 'Clean Water Project - Kwahu Community', location: 'Kwahu, Ghana' },
        { id: 'case2', title: 'Malnutrition Treatment for Children', location: 'Accra, Ghana' },
        { id: 'case3', title: 'Medical Camp for Remote Villages', location: 'Kumasi, Ghana' },
        { id: 'case4', title: 'School Supplies for Orphaned Children', location: 'Takoradi, Ghana' },
        { id: 'case5', title: 'Emergency Food Relief - Flood Area', location: 'Volta Region, Ghana' }
    ];
    return cases.find(c => c.id === caseId);
}

// Admin: Get all messages (for moderation)
function getAllMessages() {
    const allMessages = [];
    Object.values(messagingData.messages).forEach(caseMessages => {
        caseMessages.forEach(msg => {
            allMessages.push(msg);
        });
    });
    return allMessages.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
}

// Admin: Suspend user messaging
function suspendUserMessaging(userId) {
    if (!messagingData.suspendedUsers.includes(userId)) {
        messagingData.suspendedUsers.push(userId);
    }
}

// Admin: Restore user messaging
function restoreUserMessaging(userId) {
    messagingData.suspendedUsers = messagingData.suspendedUsers.filter(id => id !== userId);
}

// Report message (mock implementation)
function reportMessage(messageId, reason) {
    console.log('Message reported:', messageId, 'Reason:', reason);
    // In real implementation, this would notify admin and flag the message
}

// Auto-flag suspicious keywords (mock implementation)
function containsFlaggedKeywords(text) {
    const flaggedKeywords = ['phone', 'whatsapp', 'telegram', 'contact me', 'meet in person'];
    const lowerText = text.toLowerCase();
    return flaggedKeywords.some(keyword => lowerText.includes(keyword));
}

// Initialize messaging system when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
    // Update unread count in navbar if notification bell exists
    updateNotificationBadge();
});

// Update notification badge
function updateNotificationBadge() {
    const badge = document.getElementById('unread-badge');
    if (badge) {
        const count = getUnreadCount();
        badge.textContent = count;
        badge.style.display = count > 0 ? 'flex' : 'none';
    }
}

// ============================================
// MESSAGING STYLES
// ============================================
const messagingStyle = document.createElement('style');
messagingStyle.textContent = `
    /* Messaging Container */
    .messaging-container {
        max-width: 1200px;
        margin: 40px auto;
        padding: 0 20px;
    }
    
    .messaging-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 30px;
    }
    
    .messaging-header h2 {
        color: var(--primary);
        font-size: 1.8rem;
    }
    
    /* Message Tabs */
    .message-tabs {
        display: flex;
        gap: 10px;
        margin-bottom: 25px;
        border-bottom: 2px solid var(--border);
        padding-bottom: 0;
    }
    
    .message-tab {
        padding: 12px 24px;
        background: none;
        border: none;
        cursor: pointer;
        font-size: 1rem;
        font-weight: 600;
        color: var(--text-secondary);
        position: relative;
        transition: color 0.3s;
    }
    
    .message-tab:hover {
        color: var(--primary);
    }
    
    .message-tab.active {
        color: var(--primary);
    }
    
    .message-tab.active::after {
        content: '';
        position: absolute;
        bottom: -2px;
        left: 0;
        right: 0;
        height: 3px;
        background: var(--primary);
        border-radius: 3px 3px 0 0;
    }
    
    .message-tab .tab-count {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-width: 22px;
        height: 22px;
        padding: 0 6px;
        background: var(--primary);
        color: white;
        border-radius: 11px;
        font-size: 0.75rem;
        margin-left: 8px;
    }
    
    /* Message List */
    .message-list {
        display: flex;
        flex-direction: column;
        gap: 15px;
    }
    
    .message-card {
        background: var(--surface);
        border: 1px solid var(--border);
        border-radius: 12px;
        padding: 20px;
        cursor: pointer;
        transition: all 0.3s ease;
    }
    
    .message-card:hover {
        transform: translateY(-2px);
        box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
        border-color: var(--primary);
    }
    
    .message-card.unread {
        border-left: 4px solid var(--accent);
        background: #FEF3C7;
    }
    
    .message-card-header {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        margin-bottom: 10px;
    }
    
    .message-subject {
        font-size: 1.1rem;
        font-weight: 600;
        color: var(--text-primary);
        margin: 0;
    }
    
    .message-meta {
        display: flex;
        gap: 15px;
        align-items: center;
    }
    
    .message-timestamp {
        font-size: 0.85rem;
        color: var(--text-secondary);
    }
    
    .message-case-tag {
        display: inline-flex;
        align-items: center;
        padding: 4px 10px;
        background: #DBEAFE;
        color: #1E40AF;
        border-radius: 20px;
        font-size: 0.75rem;
        font-weight: 600;
    }
    
    .message-role-badge {
        display: inline-flex;
        padding: 3px 10px;
        border-radius: 20px;
        font-size: 0.7rem;
        font-weight: 600;
        text-transform: uppercase;
    }
    
    .message-role-badge.coordinator {
        background: #D1FAE5;
        color: #059669;
    }
    
    .message-role-badge.donor {
        background: #FEE2E2;
        color: #DC2626;
    }
    
    .message-role-badge.volunteer {
        background: #FEF3C7;
        color: #D97706;
    }
    
    .message-role-badge.admin {
        background: #E0E7FF;
        color: #4F46E5;
    }
    
    .message-body-preview {
        color: var(--text-secondary);
        font-size: 0.95rem;
        line-height: 1.5;
        margin: 10px 0;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
    }
    
    .message-sender {
        font-size: 0.9rem;
        color: var(--text-secondary);
    }
    
    .message-actions {
        display: flex;
        gap: 10px;
        margin-top: 15px;
        padding-top: 15px;
        border-top: 1px solid var(--border);
    }
    
    /* Message Thread View */
    .message-thread {
        background: var(--surface);
        border-radius: 16px;
        overflow: hidden;
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
    }
    
    .message-thread-header {
        background: linear-gradient(135deg, var(--primary) 0%, #1e3a8a 100%);
        color: white;
        padding: 25px;
    }
    
    .message-thread-header h3 {
        margin: 0 0 10px 0;
        font-size: 1.4rem;
    }
    
    .message-thread-case {
        display: inline-flex;
        align-items: center;
        padding: 6px 14px;
        background: rgba(255,255,255,0.2);
        border-radius: 20px;
        font-size: 0.85rem;
    }
    
    .message-thread-body {
        padding: 25px;
        max-height: 500px;
        overflow-y: auto;
    }
    
    .thread-message {
        display: flex;
        gap: 15px;
        margin-bottom: 25px;
    }
    
    .thread-message.sent {
        flex-direction: row-reverse;
    }
    
    .thread-avatar {
        width: 45px;
        height: 45px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-weight: 700;
        font-size: 1.1rem;
        flex-shrink: 0;
    }
    
    .thread-avatar.coordinator {
        background: #D1FAE5;
        color: #059669;
    }
    
    .thread-avatar.donor {
        background: #FEE2E2;
        color: #DC2626;
    }
    
    .thread-avatar.volunteer {
        background: #FEF3C7;
        color: #D97706;
    }
    
    .thread-avatar.admin {
        background: #E0E7FF;
        color: #4F46E5;
    }
    
    .thread-content {
        flex: 1;
        max-width: 75%;
    }
    
    .thread-message.sent .thread-content {
        text-align: right;
    }
    
    .thread-header {
        display: flex;
        align-items: center;
        gap: 10px;
        margin-bottom: 8px;
    }
    
    .thread-message.sent .thread-header {
        flex-direction: row-reverse;
    }
    
    .thread-sender-name {
        font-weight: 600;
        color: var(--text-primary);
    }
    
    .thread-bubble {
        background: #F3F4F6;
        padding: 15px 20px;
        border-radius: 18px;
        border-top-left-radius: 4px;
        line-height: 1.6;
    }
    
    .thread-message.sent .thread-bubble {
        background: #DBEAFE;
        border-top-left-radius: 18px;
        border-top-right-radius: 4px;
    }
    
    .thread-time {
        font-size: 0.8rem;
        color: var(--text-secondary);
        margin-top: 8px;
    }
    
    .thread-message.sent .thread-time {
        text-align: right;
    }
    
    /* Reply Form */
    .reply-form {
        background: #F9FAFB;
        padding: 25px;
        border-top: 1px solid var(--border);
    }
    
    .reply-form h4 {
        margin: 0 0 15px 0;
        color: var(--text-primary);
    }
    
    .reply-form input,
    .reply-form textarea {
        width: 100%;
        padding: 12px 15px;
        border: 1px solid var(--border);
        border-radius: 8px;
        font-size: 0.95rem;
        margin-bottom: 15px;
        font-family: inherit;
    }
    
    .reply-form textarea {
        min-height: 100px;
        resize: vertical;
    }
    
    .reply-form input:focus,
    .reply-form textarea:focus {
        outline: none;
        border-color: var(--primary);
        box-shadow: 0 0 0 3px rgba(30, 64, 175, 0.1);
    }
    
    .reply-form .btn-group {
        display: flex;
        gap: 10px;
        justify-content: flex-end;
    }
    
    /* Notification Bell */
    .notification-bell {
        position: relative;
        cursor: pointer;
        padding: 8px;
        display: flex;
        align-items: center;
    }
    
    .notification-bell svg {
        width: 24px;
        height: 24px;
        fill: var(--text-secondary);
        transition: fill 0.3s;
    }
    
    .notification-bell:hover svg {
        fill: var(--primary);
    }
    
    .notification-badge {
        position: absolute;
        top: 0;
        right: 0;
        min-width: 18px;
        height: 18px;
        padding: 0 5px;
        background: #EF4444;
        color: white;
        border-radius: 9px;
        font-size: 0.7rem;
        font-weight: 700;
        display: flex;
        align-items: center;
        justify-content: center;
    }
    
    /* Case Discussion Thread */
    .case-discussion {
        background: var(--surface);
        border-radius: 16px;
        overflow: hidden;
        margin-top: 40px;
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
    }
    
    .case-discussion-header {
        background: linear-gradient(135deg, var(--primary) 0%, #1e3a8a 100%);
        color: white;
        padding: 25px;
    }
    
    .case-discussion-header h3 {
        margin: 0 0 10px 0;
        font-size: 1.4rem;
    }
    
    .case-discussion-header .scripture-quote {
        font-style: italic;
        opacity: 0.9;
        font-size: 0.95rem;
        margin-top: 10px;
        padding-top: 10px;
        border-top: 1px solid rgba(255,255,255,0.2);
    }
    
    .discussion-threads {
        padding: 25px;
        max-height: 600px;
        overflow-y: auto;
    }
    
    .discussion-empty {
        text-align: center;
        padding: 40px;
        color: var(--text-secondary);
    }
    
    .discussion-empty svg {
        width: 60px;
        height: 60px;
        fill: var(--border);
        margin-bottom: 15px;
    }
    
    /* Admin Moderation Panel */
    .admin-moderation {
        background: #FEF2F2;
        border: 2px solid #FECACA;
        border-radius: 12px;
        padding: 20px;
        margin-top: 20px;
    }
    
    .admin-moderation h4 {
        color: #DC2626;
        margin: 0 0 15px 0;
        display: flex;
        align-items: center;
        gap: 10px;
    }
    
    .moderation-actions {
        display: flex;
        gap: 10px;
    }
    
    /* Toast Notification */
    .toast-notification {
        position: fixed;
        bottom: 30px;
        right: 30px;
        background: var(--primary);
        color: white;
        padding: 15px 25px;
        border-radius: 10px;
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.2);
        display: flex;
        align-items: center;
        gap: 12px;
        transform: translateY(100px);
        opacity: 0;
        transition: all 0.4s ease;
        z-index: 1000;
    }
    
    .toast-notification.show {
        transform: translateY(0);
        opacity: 1;
    }
    
    .toast-notification svg {
        width: 24px;
        height: 24px;
        fill: white;
    }
    
    /* Responsive */
    @media (max-width: 768px) {
        .messaging-header {
            flex-direction: column;
            align-items: flex-start;
            gap: 15px;
        }
        
        .message-tabs {
            overflow-x: auto;
            -webkit-overflow-scrolling: touch;
        }
        
        .message-tab {
            white-space: nowrap;
            padding: 10px 16px;
        }
        
        .thread-content {
            max-width: 100%;
        }
        
        .message-actions {
            flex-wrap: wrap;
        }
    }
`;
document.head.appendChild(messagingStyle);
