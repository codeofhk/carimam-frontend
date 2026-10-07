import { request } from './client';

export const dashboardApi = {
    getNotifications: (access_token) => {
        return request('/dashboard/notifications',{
            method: 'GET',
            headers: {
                Authorization: `Bearer ${access_token}`
            }
        })
    },

    markAllNotificationsAsRead: (access_token) => {
        return request('/dashboard/notifications/mark-read',{
            method: 'POST',
            headers: {
                Authorization: `Bearer ${access_token}`
            }
        })
    }
};