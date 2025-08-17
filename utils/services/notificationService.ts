import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

// Configure notification behavior
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export interface JobStatus {
  jobId: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  progress: number;
  ttsProvider: string;
  totalSegments: number;
  processedSegments: number;
  startTime: string;
  urls?: {
    download: string;
    stream: string;
  };
  stats?: {
    totalSegments: number;
    successfulSegments: number;
    processingTimeSeconds: number;
    durationInMinutes: number;
  };
  error?: string | null;
  endTime?: string;
}

class NotificationService {
  private static instance: NotificationService;
  private currentNotificationId: string | null = null;

  private constructor() {}

  static getInstance(): NotificationService {
    if (!NotificationService.instance) {
      NotificationService.instance = new NotificationService();
    }
    return NotificationService.instance;
  }

  async requestPermissions(): Promise<boolean> {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    return finalStatus === 'granted';
  }

  async showEpisodeGenerationNotification(
    episodeTitle: string,
    progress: number,
    status: string
  ): Promise<void> {
    const hasPermission = await this.requestPermissions();
    if (!hasPermission) {
      console.warn('Notification permissions not granted');
      return;
    }

    // Cancel previous notification if exists
    if (this.currentNotificationId) {
      await Notifications.dismissNotificationAsync(this.currentNotificationId);
    }

    let title: string;
    let body: string;

    switch (status) {
      case 'processing':
        title = '🎙️ Episode Generating...';
        body = `"${episodeTitle}" - ${progress}% complete`;
        break;
      case 'completed':
        title = '✅ Episode Ready!';
        body = `"${episodeTitle}" has been generated successfully`;
        break;
      case 'failed':
        title = '❌ Episode Generation Failed';
        body = `Failed to generate "${episodeTitle}". Please try again.`;
        break;
      default:
        title = '🎙️ Episode Generation';
        body = `"${episodeTitle}" - ${status}`;
        break;
    }

    try {
      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title,
          body,
          data: {
            episodeTitle,
            progress,
            status,
            type: 'episode_generation',
          },
          sound: status === 'completed' ? 'default' : false,
        },
        trigger: null, // Show immediately
      });

      this.currentNotificationId = notificationId;

      // Auto-dismiss after 5 seconds for processing notifications
      if (status === 'processing') {
        setTimeout(async () => {
          if (this.currentNotificationId === notificationId) {
            await Notifications.dismissNotificationAsync(notificationId);
          }
        }, 5000);
      }
    } catch (error) {
      console.error('Failed to show notification:', error);
    }
  }

  async clearCurrentNotification(): Promise<void> {
    if (this.currentNotificationId) {
      await Notifications.dismissNotificationAsync(this.currentNotificationId);
      this.currentNotificationId = null;
    }
  }

  async clearAllNotifications(): Promise<void> {
    await Notifications.dismissAllNotificationsAsync();
    this.currentNotificationId = null;
  }
}

export default NotificationService;
