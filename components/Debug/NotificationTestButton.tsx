import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import NotificationService from '@/utils/services/notificationService';
import { useTheme } from '@/utils/theme/useTheme';

interface NotificationTestButtonProps {
  onPress?: () => void;
}

const NotificationTestButton: React.FC<NotificationTestButtonProps> = ({ onPress }) => {
  const { theme } = useTheme();
  const notificationService = NotificationService.getInstance();

  const testNotifications = async () => {
    // Test processing notification
    await notificationService.showEpisodeGenerationNotification(
      "Test Episode - AI and Future of Work",
      25,
      "processing"
    );

    // Test progress update after 3 seconds
    setTimeout(async () => {
      await notificationService.showEpisodeGenerationNotification(
        "Test Episode - AI and Future of Work",
        65,
        "processing"
      );
    }, 3000);

    // Test completion after 6 seconds
    setTimeout(async () => {
      await notificationService.showEpisodeGenerationNotification(
        "Test Episode - AI and Future of Work",
        100,
        "completed"
      );
    }, 6000);

    onPress?.();
  };

  return (
    <TouchableOpacity
      style={[styles.button, { backgroundColor: theme.colors.tint }]}
      onPress={testNotifications}
    >
      <Text style={[styles.buttonText, { color: theme.colors.background }]}>
        Test Notifications
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    marginVertical: 10,
  },
  buttonText: {
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
});

export default NotificationTestButton;
