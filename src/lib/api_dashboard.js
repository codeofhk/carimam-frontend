import { request } from './client';

export const dashboardApi = {
    getNotifications: (access_token) => {
        return request('/dashboard/notifications', {
            method: 'GET',
            headers: access_token ? { Authorization: `Bearer ${access_token}` } : {}
        });
    },

    markAllNotificationsAsRead: (access_token) => {
        return request('/dashboard/notifications/mark-read', {
            method: 'POST',
            headers: access_token ? { Authorization: `Bearer ${access_token}` } : {}
        });
    },

    getHomeData: () => {
        return request('/dashboard/home', {
            method: 'GET'
        });
    },

    getChangelog: () => {
        return request('/dashboard/changelog', {
            method: 'GET'
        });
    },

    queryCopilot: (prompt) => {
        return request('/dashboard/copilot/query', {
            method: 'POST',
            body: JSON.stringify({ prompt })
        });
    }
};