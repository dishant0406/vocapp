# Episode Generation Notification System

This implementation provides real-time notifications for episode generation progress using `expo-notifications`.

## Features

- **Real-time Progress Updates**: Shows notifications with progress percentage during episode generation
- **Intelligent Polling**: Only polls when screen is focused and episodes are generating
- **Status-based Notifications**: Different notification styles for processing, completed, and failed states
- **Auto-dismissal**: Processing notifications auto-dismiss after 5 seconds to avoid spam
- **Permission Handling**: Automatically requests and manages notification permissions

## How It Works

### 1. Dashboard API Changes
The dashboard API now returns:
```typescript
{
  recentPodcasts,
  mostViewedPodcasts,
  allTopics,
  recentlyPlayedEpisodes,
  hasGeneratingEpisodes,
  generatingEpisodeId, // NEW: ID of the episode being generated
}
```

### 2. Job Status Polling
Instead of using a separate job status endpoint, the system now:
1. Uses `generatingEpisodeId` from dashboard data
2. Polls the job status endpoint: `/podcast/episode/{episodeId}/job-status`
3. Shows notifications based on job progress

### 3. Notification Flow
```
Episode Created → Dashboard Updates → Polling Starts → Progress Notifications → Completion Notification
```

## Components

### NotificationService (`utils/services/notificationService.ts`)
- Singleton service to manage notifications
- Handles permission requests
- Creates and manages episode generation notifications
- Auto-dismisses processing notifications

### useEpisodePolling Hook (`utils/hooks/useEpisodePolling.ts`)
- Manages polling lifecycle based on screen focus and generation status
- Integrates with NotificationService for progress updates
- Automatically stops polling when episodes complete
- Refreshes dashboard data on completion

### useNotificationSetup Hook (`utils/hooks/useNotificationSetup.ts`)
- Initializes notification system on app launch
- Handles notification interactions
- Sets up event listeners for foreground and response handling

## Usage

### In App Layout
```typescript
import { useNotificationSetup } from '@/utils/hooks/useNotificationSetup';

export default function RootLayout() {
  useNotificationSetup(); // Initialize notifications
  // ... rest of component
}
```

### In Dashboard/Home Screen
```typescript
import { useEpisodePolling } from '@/utils/hooks/useEpisodePolling';

export default function HomeScreen() {
  const [isScreenFocused, setIsScreenFocused] = useState(true);
  
  // Auto-manages polling based on screen focus and generation status
  useEpisodePolling({ isScreenFocused });
  
  // ... rest of component
}
```

## Notification Types

### Processing Notification
- **Title**: "🎙️ Episode Generating..."
- **Body**: '"Episode Title" - 45% complete'
- **Auto-dismiss**: 5 seconds
- **Sound**: None

### Completion Notification
- **Title**: "✅ Episode Ready!"
- **Body**: '"Episode Title" has been generated successfully'
- **Auto-dismiss**: Never (user must dismiss)
- **Sound**: Default notification sound

### Failed Notification
- **Title**: "❌ Episode Generation Failed"
- **Body**: 'Failed to generate "Episode Title". Please try again.'
- **Auto-dismiss**: Never (user must dismiss)
- **Sound**: None

## Configuration

### App.json Setup
```json
{
  "expo": {
    "plugins": [
      [
        "expo-notifications",
        {
          "icon": "./assets/icons/android.png",
          "color": "#ffffff",
          "sounds": ["./assets/notification-sound.wav"]
        }
      ]
    ]
  }
}
```

### Polling Configuration
- **Default Interval**: 5 seconds
- **Progress Threshold**: Shows notification every 10% progress change
- **Screen Focus**: Only polls when screen is focused
- **Auto-stop**: Stops when episode completes or fails

## API Integration

### Job Status Response Format
```typescript
{
  "jobId": "uuid",
  "status": "completed" | "processing" | "failed",
  "progress": 100,
  "ttsProvider": "AZURE_OPENAI",
  "totalSegments": 74,
  "processedSegments": 74,
  "startTime": "ISO string",
  "urls": {
    "download": "mp3 url",
    "stream": "m3u8 url"
  },
  "stats": {
    "totalSegments": 74,
    "successfulSegments": 74,
    "processingTimeSeconds": 141.75,
    "durationInMinutes": 21.61
  },
  "error": null,
  "endTime": "ISO string"
}
```

## Benefits

1. **Better UX**: Users get real-time feedback on episode generation
2. **Reduced API Calls**: Intelligent polling only when needed
3. **Native Feel**: Uses platform-native notifications
4. **Battery Efficient**: Stops polling when not needed
5. **Permission-aware**: Gracefully handles denied permissions

## Future Enhancements

- Background notifications using push notifications
- Rich notifications with episode artwork
- Action buttons in notifications (e.g., "Listen Now")
- Notification grouping for multiple episodes
- Custom notification sounds per status
