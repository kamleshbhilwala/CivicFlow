import { User } from '../contexts/AuthContext';
import { UserRole, VerificationStatus } from '../types';

const USERS_DB_KEY = 'civic_users_db';

export const userService = {
    // Get all users (For Admin Dashboard)
    getAllUsers: (): User[] => {
        try {
            const data = localStorage.getItem(USERS_DB_KEY);
            return data ? JSON.parse(data) : [];
        } catch (e) {
            console.error("Failed to load users", e);
            return [];
        }
    },

    // Save or Update a user
    saveUser: (user: User) => {
        try {
            const users = userService.getAllUsers();
            const index = users.findIndex(u => u.id === user.id);

            if (index >= 0) {
                // Update existing
                users[index] = user;
            } else {
                // Add new
                users.push(user);
            }
            localStorage.setItem(USERS_DB_KEY, JSON.stringify(users));
        } catch (e) {
            console.error("Failed to save user", e);
        }
    },

    // Update specific fields (Admin Actions)
    updateUserStatus: (userId: string, updates: Partial<User>) => {
        const users = userService.getAllUsers();
        const updatedUsers = users.map(u =>
            u.id === userId ? { ...u, ...updates } : u
        );
        localStorage.setItem(USERS_DB_KEY, JSON.stringify(updatedUsers));

        // Also update current session if it matches (for immediate reflection if admin edits themselves, though unlikely)
        const currentSession = localStorage.getItem('civic_user_session');
        if (currentSession) {
            const currentUser = JSON.parse(currentSession);
            if (currentUser.id === userId) {
                localStorage.setItem('civic_user_session', JSON.stringify({ ...currentUser, ...updates }));
            }
        }
    },

    deleteUser: (userId: string) => {
        const users = userService.getAllUsers();
        const filtered = users.filter(u => u.id !== userId);
        localStorage.setItem(USERS_DB_KEY, JSON.stringify(filtered));
    }
};
