import { useCallback, useEffect, useRef } from 'react';
import { getJobStatusByEpisodeId } from '@/utils/api/calls';
import handleApiCall from '@/utils/api/apiHandler';
import NotificationService, { JobStatus } from '@/utils/services/notificationService';
import useDashboardStore from '@/utils/store/dashboardStore';

interface UseEpisodePollingOptions {
  isScreenFocused?: boolean;
  pollingInterval?: number; // in milliseconds, default 5000 (5 seconds)
}

export const useEpisodePolling = (options: UseEpisodePollingOptions = {}) => {
  const { isScreenFocused = true, pollingInterval = 5000 } = options;
  const { dashboardData, fetchDashboard } = useDashboardStore();
  const pollingIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const notificationService = useRef(NotificationService.getInstance());
  const lastProgressRef = useRef<number>(0);
  const episodeTitleRef = useRef<string>('');

  const pollJobStatus = useCallback(async (episodeId: string) => {
    try {
      await handleApiCall(getJobStatusByEpisodeId, [episodeId], {
        onSuccess: async (response) => {
          const jobStatus: JobStatus = response.data.jobStatus;
          const episodeTitle = response.data.episodeTitle || 'Episode';
          
          // Store episode title for notifications
          episodeTitleRef.current = episodeTitle;

          const currentProgress = jobStatus.progress || 0;
          const status = jobStatus.status;

          // Show notification only if progress changed significantly (every 10%) or status changed
          const progressDiff = Math.abs(currentProgress - lastProgressRef.current);
          const shouldShowNotification = progressDiff >= 10 || 
                                       status === 'completed' || 
                                       status === 'failed' ||
                                       lastProgressRef.current === 0;

          if (shouldShowNotification) {
            await notificationService.current.showEpisodeGenerationNotification(
              episodeTitle,
              currentProgress,
              status
            );
            lastProgressRef.current = currentProgress;
          }

          // If completed or failed, refresh dashboard and stop polling
          if (status === 'completed' || status === 'failed') {
            console.log(`Episode generation ${status}. Refreshing dashboard...`);
            await fetchDashboard();
            
            // Clear polling
            if (pollingIntervalRef.current) {
              clearInterval(pollingIntervalRef.current);
              pollingIntervalRef.current = null;
            }
          }
        },
        onError: (error) => {
          console.error('Error polling job status:', error);
          // Don't stop polling on error, just log it
        },
      });
    } catch (error) {
      console.error('Unexpected error during job status polling:', error);
    }
  }, [fetchDashboard]);

  const startPolling = useCallback((episodeId: string) => {
    // Clear any existing polling
    if (pollingIntervalRef.current) {
      clearInterval(pollingIntervalRef.current);
    }

    console.log(`Starting job status polling for episode: ${episodeId}`);
    
    // Reset progress tracking
    lastProgressRef.current = 0;
    
    // Poll immediately, then set interval
    pollJobStatus(episodeId);
    
    pollingIntervalRef.current = setInterval(() => {
      if (isScreenFocused) {
        pollJobStatus(episodeId);
      }
    }, pollingInterval);
  }, [pollJobStatus, isScreenFocused, pollingInterval]);

  const stopPolling = useCallback(() => {
    if (pollingIntervalRef.current) {
      console.log('Stopping job status polling');
      clearInterval(pollingIntervalRef.current);
      pollingIntervalRef.current = null;
    }
  }, []);

  // Auto-start/stop polling based on dashboard data
  useEffect(() => {
    if (!isScreenFocused) {
      stopPolling();
      return;
    }

    if (dashboardData?.hasGeneratingEpisodes && dashboardData?.generatingEpisodeId) {
      startPolling(dashboardData.generatingEpisodeId);
    } else {
      stopPolling();
      // Clear notifications when no episodes are generating
      notificationService.current.clearCurrentNotification();
    }

    return () => {
      stopPolling();
    };
  }, [
    dashboardData?.hasGeneratingEpisodes,
    dashboardData?.generatingEpisodeId,
    isScreenFocused,
    startPolling,
    stopPolling
  ]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopPolling();
    };
  }, [stopPolling]);

  return {
    isPolling: !!pollingIntervalRef.current,
    startPolling,
    stopPolling,
  };
};
