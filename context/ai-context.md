# LeadBajaar App - AI Context

This document provides context for AI assistants to understand the project structure, technology stack, and business logic of the LeadBajaar mobile application.

## Project Overview
LeadBajaar App is the mobile interface for the lead management and CRM platform. It allows users to manage leads, view analytics, and communicate with clients on the go.

## Tech Stack
- **Framework**: [React Native](https://reactnative.dev/) (CLI)
- **Language**: TypeScript
- **Navigation**: [React Navigation](https://reactnavigation.org/) (Native Stack & Bottom Tabs)
- **Styling**: `StyleSheet` with a centralized theme system (`src/constants/theme.ts`)
- **Icons**: `react-native-vector-icons` (MaterialIcons, Ionicons)
- **State Management**: React Context API (`AuthContext`)
- **API Client**: [Axios](https://axios-http.com/)
- **Storage**: `@react-native-async-storage/async-storage`

## Directory Structure
- `/src`
  - `/components`: Reusable UI components.
    - `/Dashboard`: Dashboard-specific components.
  - `/constants`: App-wide constants (theme, colors).
  - `/contexts`: React Context definitions (AuthContext).
  - `/lib`: Library configurations (API client).
  - `/navigation`: Navigation configuration (AppNavigator, TabNavigator).
  - `/screens`: Application screens.
  - `/types`: TypeScript type definitions.

## Key Mobile Features
1. **Dashboard**: Overview of sales performance, quick actions, and upcoming events.
2. **Lead Management**: List view of leads with filtering and search. Detailed lead profiles.
3. **Meetings**: Calendar view and meeting management.
4. **Live Chat**: Real-time communication interface.
5. **Profile & Settings**: User profile management and app settings.

## Development Standards
- **Component Structure**: Functional components with hooks.
- **Styling**: Use the distinct `theme.ts` tokens for colors and spacing. Avoid hardcoded values.
- **Navigation**: Use typed navigation props where possible.
- **API Integration**: All API calls should go through `src/lib/api.ts`.
- **Error Handling**: Use the centralized error handling in the API client.

## AI Tool Instructions
When assisting with this codebase:
- Use `src/lib/api.ts` for all data fetching.
- Respect the safe area context for layout.
- Use `MaterialIcons` as the primary icon set.
- Maintain consistent error handling and loading states.
