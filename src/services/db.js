
/**
 * Mock Database Service
 * Mimics a real database using localStorage persistence.
 * Follows the formal schema design.
 */

const generateUUID = () => {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
        var r = Math.random() * 16 | 0, v = c == 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
    });
};

class Table {
    constructor(tableName, defaultData = []) {
        this.key = `muthwii_db_${tableName}`;
        const existing = localStorage.getItem(this.key);
        console.log(`Initializing Table: ${tableName}, Existing: ${!!existing}`);
        if (!existing || existing === '[]') {
            console.log(`Seeding default data for ${tableName}`);
            localStorage.setItem(this.key, JSON.stringify(defaultData));
        } else if (tableName === 'users') {
            // Force ensure admin exists even if users table already has data
            try {
                const users = JSON.parse(existing);
                const adminExists = users.some(u => u.email === 'admin@muthwii.com');
                if (!adminExists && Array.isArray(defaultData) && defaultData.length > 0) {
                    // Update default data password in memory before seeding
                    const seededAdmin = { ...defaultData[0], password: 'admin123' };
                    localStorage.setItem(this.key, JSON.stringify([...users, seededAdmin]));
                }
            } catch (e) {
                localStorage.setItem(this.key, JSON.stringify(defaultData));
            }
        }
    }

    getAll() {
        try {
            return JSON.parse(localStorage.getItem(this.key) || '[]');
        } catch (e) {
            console.error(`Error parsing table ${this.key}`, e);
            return [];
        }
    }

    getById(id) {
        return this.getAll().find(item => item.id === id);
    }

    find(callback) {
        return this.getAll().find(callback);
    }

    query(callback) {
        return this.getAll().filter(callback);
    }

    create(data) {
        const items = this.getAll();
        const newItem = {
            id: generateUUID(),
            created_at: new Date().toISOString(),
            ...data
        };
        items.unshift(newItem); // New items at the top
        localStorage.setItem(this.key, JSON.stringify(items));
        return newItem;
    }

    update(id, updates) {
        const items = this.getAll();
        const index = items.findIndex(item => item.id === id);
        if (index !== -1) {
            items[index] = { ...items[index], ...updates, updated_at: new Date().toISOString() };
            localStorage.setItem(this.key, JSON.stringify(items));
            return items[index];
        }
        return null;
    }

    delete(id) {
        const items = this.getAll();
        const filtered = items.filter(item => item.id !== id);
        localStorage.setItem(this.key, JSON.stringify(filtered));
        return true;
    }

    query(callback) {
        return this.getAll().filter(callback);
    }
}

// Initialize Tables
export const db = {
    users: new Table('users', [
        { id: 'admin_1', username: 'admin', email: 'admin@muthwii.com', password: 'admin123', role: 'ADMIN', status: 'ACTIVE', date_joined: '2026-01-01T00:00:00Z' }
    ]),
    posts: new Table('posts', []),
    ads: new Table('ads', []),
    listings: new Table('listings', []),
    payments: new Table('payments', []),
    notifications: new Table('notifications', []),
    jobs: new Table('jobs', [
        {
            id: 'job_1',
            title: "Senior AI Engineer",
            company: "NeuralNet Africa",
            location: "Konza City / Remote",
            salary: "Ksh 450k - 600k",
            type: "Full-Time",
            category: "Tech",
            description: "Lead AI development for the next generation of African tech.",
            posted: new Date().toISOString(),
            status: 'ACTIVE',
            user_id: 'admin_1',
            sponsored: true
        }
    ]),
    applications: new Table('applications', []),
    categories: new Table('categories', ['News', 'Business', 'Jobs', 'Entertainment', 'Technology', 'Lifestyle'])
};

export default db;
