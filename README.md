# Qall - Modern Dialer App

Qall is a premium, modern dialer application built with React Native and Expo. It features a sleek dark mode interface, T9 predictive search, direct calling capabilities, and a seamless user experience.

## Features

-   **Premium UI**: Glassmorphism design, smooth animations, and a dark theme.
-   **Smart Search**: T9 predictive search (names and numbers) and standard text search.
-   **Direct Calling**: Bypasses the system dialer prompt on Android (requires native build).
-   **Call Detection**: Detects incoming/outgoing calls and shows a custom in-call UI.
-   **Call History**: View and manage your recent calls.
-   **Contacts Integration**: Access and search your device contacts.

## Prerequisites

-   Node.js
-   npm or yarn
-   Android Studio (for Android build)
-   Xcode (for iOS build - Mac only)

## Installation

1.  Clone the repository:
    ```bash
    git clone https://github.com/NoManNayeem/Qall.git
    cd Qall
    ```

2.  Install dependencies:
    ```bash
    npm install
    ```

## Running the App

### Expo Go (Limited Features)
Run the app in Expo Go for quick UI testing. Note that native features like Direct Calling and Call Detection will be disabled.
```bash
npx expo start -c
```

### Native Build (Full Features)
To use all features, you must build the native app.

1.  **Prebuild**:
    ```bash
    npx expo prebuild
    ```

2.  **Run on Android**:
    ```bash
    npx expo run:android
    ```

3.  **Run on iOS**:
    ```bash
    npx expo run:ios
    ```

## Permissions

The app requires the following permissions:
-   `READ_CONTACTS`: To display and search contacts.
-   `CALL_PHONE`: To initiate phone calls.
-   `READ_PHONE_STATE`: To detect call status (incoming/outgoing/connected).
-   `READ_CALL_LOG`: To display call history.

## Tech Stack

-   **Framework**: React Native (Expo)
-   **Navigation**: React Navigation
-   **UI**: React Native Paper, Expo Linear Gradient
-   **Animations**: React Native Reanimated
-   **Native Modules**: `react-native-immediate-phone-call`, `react-native-call-detection`
