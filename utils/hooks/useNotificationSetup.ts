import { useEffect } from 'react';
import * as Notifications from 'expo-notifications';
import NotificationService from '@/utils/services/notificationService';

export const useNotificationSetup = () => {
  useEffect(() => {
    // Initialize notification service
    const notificationService = NotificationService.getInstance();
    
    // Request permissions on app launch
    notificationService.requestPermissions();

    // Handle notification received while app is in foreground
    const foregroundSubscription = Notifications.addNotificationReceivedListener(
      (notification) => {
        console.log('Notification received in foreground:', notification);
      }
    );

    // Handle notification tapped/clicked
    const responseSubscription = Notifications.addNotificationResponseReceivedListener(
      (response) => {
        console.log('Notification response:', response);
        const notificationData = response.notification.request.content.data;
        
        // Handle different types of notifications
        if (notificationData?.type === 'episode_generation') {
          // Could navigate to specific episode or show status
          console.log('Episode generation notification tapped:', notificationData);
        }
      }
    );

    // Cleanup subscriptions
    return () => {
      foregroundSubscription.remove();
      responseSubscription.remove();
    };
  }, []);
};
