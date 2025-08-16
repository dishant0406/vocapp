# VocApp - Comprehensive Testing Instructions

## Overview
VocApp is a React Native podcast application built with Expo that allows users to listen to podcasts, create their own podcasts using AI, bookmark content, and manage their listening experience. The app supports both iOS and Android platforms with features like Google authentication, audio playback, push notifications, and theme customization.

## Pre-Testing Setup

### Required Accounts & Credentials
- Google account for authentication testing
- Device with internet connection
- Push notification permissions enabled
- Audio playback permissions enabled

### Test Environment
- Test on both iOS and Android devices if possible
- Test on different screen sizes (phone/tablet)
- Test with different network conditions (WiFi, cellular, offline)
- Test with different system themes (light/dark mode)

---

## 1. Authentication & Onboarding

### 1.1 Initial App Launch
**Test Steps:**
1. Install and launch the app for the first time
2. Verify splash screen appears with app logo
3. Check that the onboarding screen loads properly

**Expected Results:**
- Splash screen displays with VocApp logo
- Smooth transition to authentication screen
- Welcome message: "Let's get started with your first podcast!"
- Google Sign In button is visible and functional

### 1.2 Google Authentication
**Test Steps:**
1. Tap "Sign In with Google" button
2. Complete Google authentication flow
3. Grant necessary permissions
4. Verify successful login

**Expected Results:**
- Google sign-in modal opens correctly
- Authentication completes successfully
- User is redirected to main app (tabs interface)
- User profile information is loaded

**Error Cases to Test:**
- Cancel authentication mid-flow
- Network interruption during auth
- Invalid/expired Google credentials
- Permission denial

---

## 2. Main Navigation & Home Screen

### 2.1 Tab Navigation
**Test Steps:**
1. After successful login, verify tab bar is visible
2. Test each tab: Home, Create (center button), Bookmarks
3. Verify tab icons and navigation work correctly

**Expected Results:**
- Three-tab layout with Home, Create (center), and Bookmarks
- Create button has special styling (elevated, different design)
- Smooth navigation between tabs
- Tab bar adapts when audio is playing (rounded corners disappear)

### 2.2 Home Screen Content
**Test Steps:**
1. Navigate to Home tab
2. Verify personalized greeting with user's name
3. Check for "Recently Played" section (if applicable)
4. Verify "Recent Podcasts" and "Most Viewed Podcasts" sections
5. Test pull-to-refresh functionality

**Expected Results:**
- Greeting: "Hey [FirstName]! 👋"
- Subtitle: "Listen to your favorite podcasts."
- Search bar at the top
- Podcast topic filters/categories
- Horizontal scrollable podcast sections
- Loading states during data fetch
- Refresh control works properly

### 2.3 Search Functionality
**Test Steps:**
1. Tap on search bar
2. Enter search terms
3. Press search/enter
4. Verify search results page

**Expected Results:**
- Search bar accepts text input
- Keyboard appears with search button
- Redirects to `/podcasts?sort=search&query=[term]`
- Search results display relevant podcasts
- "Results for [query]" header shown

---

## 3. Podcast Discovery & Browsing

### 3.1 Podcast Categories/Topics
**Test Steps:**
1. On home screen, interact with topic filters
2. Select different categories
3. Verify filtered results

**Expected Results:**
- Topic tags are selectable
- Selecting a topic filters podcast display
- "All" option shows all podcasts
- Smooth transition between filtered and unfiltered views

### 3.2 Podcast Sections
**Test Steps:**
1. Scroll through "Recent Podcasts" section
2. Scroll through "Most Viewed Podcasts" section
3. Tap "View All" or similar navigation links
4. Test horizontal scrolling in podcast sections

**Expected Results:**
- Horizontal scrollable podcast cards
- Each card shows: cover image, title, duration
- Tapping a podcast navigates to podcast detail page
- "View All" links work correctly

### 3.3 Podcast Detail Page
**Test Steps:**
1. Tap on any podcast from home or browse sections
2. Verify podcast detail page loads
3. Test all interactive elements

**Expected Results:**
- Large cover image at top
- Podcast title and description
- Average duration display
- Back button (top-left)
- Bookmark button (top-right)
- Create episode button (AI mic icon, top-right)
- Episodes list at bottom
- Bookmark functionality works (add/remove)

---

## 4. Audio Playback & Player

### 4.1 Episode Playback
**Test Steps:**
1. From podcast detail page, tap on an episode
2. Verify episode player screen loads
3. Test all audio controls

**Expected Results:**
- Episode player screen with large cover art
- Rotating disk animation when playing
- Audio controls: play/pause, skip forward/backward (10s)
- Volume control and mute button
- Waveform visualization
- Progress indicator with time stamps
- Bookmark button for episode

### 4.2 Audio Player Controls
**Test Steps:**
1. Test play/pause functionality
2. Test skip forward (10 seconds)
3. Test skip backward (10 seconds)
4. Test volume/mute controls
5. Test seeking by tapping on waveform
6. Test bookmark toggle

**Expected Results:**
- Play/pause works immediately
- Skip controls work accurately (10-second jumps)
- Volume controls affect audio level
- Mute toggles audio on/off
- Waveform allows seeking to specific positions
- Bookmark status updates correctly

### 4.3 Mini Audio Player
**Test Steps:**
1. Start playing an episode
2. Navigate away from episode player
3. Verify mini player appears at bottom
4. Test mini player controls

**Expected Results:**
- Mini player appears at bottom of screen
- Shows current episode info and controls
- Play/pause works from mini player
- Tapping mini player returns to full episode view
- Mini player persists across app navigation

### 4.4 Background Playback
**Test Steps:**
1. Start playing an episode
2. Minimize app or switch to another app
3. Verify audio continues playing
4. Test notification controls (if available)

**Expected Results:**
- Audio continues in background
- System media controls work
- Push notification with playback controls (if implemented)
- Returning to app shows correct playback state

---

## 5. Podcast Creation (AI Features)

### 5.1 Create Podcast Sheet
**Test Steps:**
1. Tap the center "Create" button in tab bar
2. Verify create podcast modal opens
3. Test form inputs and validation

**Expected Results:**
- Modal slides up from bottom
- Title: "Create your own podcast"
- Topic input field with placeholder
- Duration selection tags (30 min, 1 hour, 2 hours)
- Create button (disabled until form is complete)
- Form validation works correctly

### 5.2 Podcast Generation Process
**Test Steps:**
1. Fill in topic (e.g., "latest tech news")
2. Select duration
3. Tap "Create Podcast"
4. Monitor generation process

**Expected Results:**
- Success message: "Podcast creation started! We'll notify you when it's ready."
- Modal closes after creation
- Home screen shows "Episodes are being generated... ⏳" message
- Create button shows loading animation during generation
- Dashboard polls for updates every 5 seconds
- Push notification when podcast is ready (if implemented)

### 5.3 Create Episode Feature
**Test Steps:**
1. From podcast detail page, tap AI mic icon
2. Fill in episode creation form
3. Submit episode creation

**Expected Results:**
- Episode creation modal opens
- Similar interface to podcast creation
- Episode gets added to existing podcast
- Generation status updates appropriately

---

## 6. Bookmarks & Favorites

### 6.1 Bookmark Functionality
**Test Steps:**
1. Bookmark a podcast from detail page
2. Bookmark an episode from player
3. Navigate to Bookmarks tab
4. Verify bookmarked items appear

**Expected Results:**
- Bookmark icon toggles between filled/unfilled states
- Success toast: "Added to bookmarks!" / "Removed from bookmarks!"
- Bookmarks tab shows all bookmarked content
- Both podcasts and episodes can be bookmarked

### 6.2 Bookmarks Management
**Test Steps:**
1. Go to Bookmarks tab
2. View bookmarked items
3. Remove bookmarks using the bookmark icon
4. Test pull-to-refresh

**Expected Results:**
- Grid layout of bookmarked podcasts/episodes
- Remove button (bookmark icon) on each item
- Items removed immediately after confirmation
- Refresh updates bookmark status
- "No bookmarks found" message when empty

---

## 7. User Profile & Settings

### 7.1 Profile Screen
**Test Steps:**
1. Tap user avatar on home screen
2. Navigate to profile page
3. Verify all profile information and options

**Expected Results:**
- User avatar, name, and email displayed
- Podcast limit information (e.g., "5 / 10")
- Menu options: App Settings, Contact Us, Terms and Conditions, Logout
- All menu items navigate correctly

### 7.2 App Settings
**Test Steps:**
1. From profile, tap "App Settings"
2. Navigate to theme settings
3. Test theme switching

**Expected Results:**
- Settings page with theme option
- Theme page shows current theme status
- Light/Dark/System theme options available
- Theme changes apply immediately
- System theme follows device settings

### 7.3 Theme Switching
**Test Steps:**
1. Test Light theme
2. Test Dark theme  
3. Test System theme (auto)
4. Verify theme persistence across app restarts

**Expected Results:**
- Immediate theme changes throughout app
- All UI elements adapt to selected theme
- Theme preference persists after app restart
- System theme follows device dark/light mode changes

---

## 8. Additional Features

### 8.1 Contact & Support
**Test Steps:**
1. Navigate to Contact Us page
2. Verify contact information is displayed
3. Test any contact methods (email links, etc.)

**Expected Results:**
- Contact information clearly displayed
- Support hours and contact methods shown
- Email links open default mail app
- Professional presentation of contact details

### 8.2 Terms & Conditions
**Test Steps:**
1. Navigate to Terms and Conditions
2. Scroll through content
3. Verify formatting and readability

**Expected Results:**
- Terms content loads properly
- Last updated date shown
- Scrollable content with proper formatting
- Contact information for terms-related questions

### 8.3 Logout Functionality
**Test Steps:**
1. From profile, tap "Logout"
2. Confirm logout action
3. Verify return to authentication screen

**Expected Results:**
- Logout confirmation (if implemented)
- Audio playback stops
- User session cleared
- Returns to authentication screen
- Cannot access protected content without re-authentication

---

## 9. Error Handling & Edge Cases

### 9.1 Network Connectivity
**Test Steps:**
1. Test app with no internet connection
2. Test with poor network conditions
3. Test network interruption during audio playback
4. Test network recovery

**Expected Results:**
- Appropriate error messages for network issues
- Graceful handling of connection loss
- Audio playback handles network interruptions
- App recovers when connection is restored

### 9.2 Audio Playback Errors
**Test Steps:**
1. Test with invalid audio URLs
2. Test with corrupted audio files
3. Test interruption by phone calls
4. Test with other audio apps

**Expected Results:**
- Error messages for playback failures
- Graceful handling of audio interruptions
- Proper audio session management
- Recovery after interruptions

### 9.3 Data Loading States
**Test Steps:**
1. Monitor loading states throughout app
2. Test with slow network conditions
3. Verify loading indicators and empty states

**Expected Results:**
- Loading indicators shown during data fetch
- Skeleton screens or spinners where appropriate
- "No data" states when content is empty
- Timeout handling for long requests

---

## 10. Performance & Usability

### 10.1 App Performance
**Test Steps:**
1. Monitor app startup time
2. Test navigation speed between screens
3. Check memory usage during extended use
4. Test with multiple podcasts/episodes

**Expected Results:**
- Fast app startup (< 3 seconds)
- Smooth navigation transitions
- No memory leaks during extended use
- Efficient handling of large content lists

### 10.2 User Experience
**Test Steps:**
1. Test accessibility features
2. Verify touch targets are appropriate size
3. Test with different device orientations
4. Verify text readability and contrast

**Expected Results:**
- Accessible to users with disabilities
- Touch targets meet minimum size requirements
- Proper handling of device rotation
- Good contrast ratios and readable text

---

## 11. Push Notifications (OneSignal)

### 11.1 Notification Setup
**Test Steps:**
1. Grant notification permissions during setup
2. Verify user registration with OneSignal
3. Test notification delivery

**Expected Results:**
- Permission request appears appropriately
- User successfully registered for notifications
- Test notifications delivered correctly

### 11.2 Podcast Generation Notifications
**Test Steps:**
1. Create a new podcast
2. Wait for generation completion
3. Verify notification is received

**Expected Results:**
- Notification received when podcast generation completes
- Notification content is relevant and clear
- Tapping notification opens relevant content

---

## Bug Reporting Template

When reporting bugs, include:

**Bug Title:** Brief description of the issue

**Steps to Reproduce:**
1. Step 1
2. Step 2
3. Step 3

**Expected Result:** What should happen

**Actual Result:** What actually happened

**Device Information:**
- Device model
- OS version
- App version
- Network conditions

**Screenshots/Videos:** If applicable

**Additional Notes:** Any other relevant information

---

## Test Completion Checklist

- [ ] Authentication flow works correctly
- [ ] All navigation functions properly
- [ ] Audio playback works in all scenarios
- [ ] Podcast creation and AI features function
- [ ] Bookmarks can be added and removed
- [ ] Profile and settings work correctly
- [ ] Theme switching functions properly
- [ ] Error handling is appropriate
- [ ] Performance is acceptable
- [ ] Push notifications work (if applicable)
- [ ] App works on both iOS and Android
- [ ] All edge cases handled gracefully

---

## Priority Testing Areas

**High Priority:**
1. Authentication and login
2. Audio playback functionality
3. Podcast creation (core AI feature)
4. Basic navigation and browsing

**Medium Priority:**
1. Bookmarks and favorites
2. Search functionality
3. Profile and settings
4. Theme switching

**Low Priority:**
1. Contact and terms pages
2. Advanced error scenarios
3. Performance optimization
4. Accessibility features

This comprehensive testing guide covers all major functionality in the VocApp. Focus on high-priority areas first, then work through medium and low priority features based on available testing time and resources.