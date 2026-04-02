# NewsBit Project Context

## Overview
NewsBit is an AI-powered, location-based news aggregator featuring bite-sized news bits, multi-location support, and a dark editorial aesthetic.

## Features Implemented
- **Firebase Integration:** Full setup including Authentication (Google Sign-In), Firestore database, and security rules.
- **Daily Digest System:**
    - **Settings:** Users can opt-in to email or in-app digests.
    - **Generation:** Server-side news fetching via `/api/news` (using NewsAPI) and summarization using Gemini.
    - **In-App Display:** `MyDigest` component to view the latest curated digest.
    - **Notifications:** `NotificationManager` alerts users in-app when a new digest is available, tracking the last viewed date.
- **News Aggregation:** Backend API endpoint for fetching news headlines.
- **Authentication:** Google Sign-In integrated into the header.

## Requested Features (Pending Implementation)
- AI-generated headlines + summaries (using Claude API - currently using Gemini).
- Real web searches via `web_search` tool on every API call.
- Real source URLs with "Read Full Story →" links.
- Real timestamps from actual article metadata.
- Coverage from state-owned, private, and independent outlets.
- Multi-language support with automatic translation.
- Source attribution + credibility indicators (state / private / independent badges).
- Cross-story comparison (expand overlay).

## Note on Free Tier
Regarding your question about the free tier: As an AI assistant, I do not have access to your billing information, account status, or usage quotas. Please check your account settings in the AI Studio dashboard for information regarding your tier and usage limits.
