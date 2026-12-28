# Mobile Health Application — Frontend Prototype

An exploratory React Native / Expo mobile application for health and wellness interfaces. This repository contains an earlier frontend implementation, including onboarding, authentication-related screens, health predictions and vitals views.

## Stack

- React Native and Expo
- TypeScript
- Expo Router (file-based navigation)

## Project structure

~~~text
app/         # Screens, navigation and layouts
components/  # Reusable UI components
context/     # Shared application context
hooks/       # Reusable React hooks
services/    # API integration layer
store/       # Application state
assets/      # Visual resources
~~~

## Local development

Install Node.js and npm, then run:

~~~bash
git clone https://github.com/aziz-khemiri/aziz123.git
cd aziz123
npm install
npx expo start
~~~

Backend-dependent functionality requires compatible API services and local configuration. Use synthetic data for development. This is an experimental academic prototype; it is not a clinically validated diagnostic application.

See the [professional portfolio](https://aziz-khemiri.github.io/portfolio/) for the broader project context.
