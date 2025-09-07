# AuraAI - AI Companion Application

## Overview

AuraAI is a comprehensive AI companion mobile application built with a React frontend and Express.js backend. The app provides users with an interactive AI buddy that supports multiple communication modes including text chat, voice conversations, and video calls. Key features include mood tracking and journaling, personalized AI interactions, and user profile management with customizable avatar styles and voice preferences.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **UI Library**: Shadcn/ui components built on top of Radix UI primitives
- **Styling**: Tailwind CSS with CSS variables for theming
- **State Management**: React Query (TanStack Query) for server state management
- **Routing**: Wouter for lightweight client-side routing
- **Component Structure**: Modular components organized by feature (avatar, chat, mood, layout)

The frontend follows a mobile-first design approach with a maximum width container to simulate a mobile app experience. The application uses a tab-based navigation pattern with dedicated pages for Home, Chat, Voice, Video, Mood Journal, and Profile management.

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **API Design**: RESTful API endpoints for users, conversations, messages, and mood entries
- **Data Layer**: Abstracted storage interface with in-memory implementation for development
- **Request Handling**: Comprehensive logging and error handling middleware
- **Development Setup**: Vite integration for hot module replacement and development server

The backend implements a clean separation of concerns with dedicated services for AI interactions and a flexible storage interface that can be easily swapped for database implementations.

### Database Schema
- **ORM**: Drizzle ORM with PostgreSQL dialect
- **Schema Design**: Four main entities:
  - Users: Profile information, preferences, friendship level tracking
  - Conversations: Chat sessions with mode support (text/voice/video)
  - Messages: Individual messages with role-based content and metadata
  - Mood Entries: User mood tracking with optional notes
- **Relationships**: Proper foreign key relationships between users, conversations, and messages

### Authentication and Authorization
Currently implements a basic user system without authentication middleware. The application relies on user IDs for data access control and stores user preferences locally in browser storage.

### AI Integration
- **Service**: OpenAI integration using GPT-5 model
- **Features**: Contextual chat responses, emotion detection, mood analysis
- **Response Format**: Structured JSON responses with message content and emotional context
- **Personalization**: AI responses adapt based on user mood and conversation history

## External Dependencies

### Core Dependencies
- **@neondatabase/serverless**: Serverless PostgreSQL database client
- **drizzle-orm**: TypeScript ORM for database operations
- **drizzle-kit**: Database migration and schema management tools

### UI and Styling
- **@radix-ui/***: Comprehensive set of unstyled, accessible UI components
- **tailwindcss**: Utility-first CSS framework
- **class-variance-authority**: Utility for creating variant-based component APIs
- **lucide-react**: Icon library for consistent iconography

### State Management and Data Fetching
- **@tanstack/react-query**: Powerful data synchronization for React applications
- **react-hook-form**: Performant forms library with validation support
- **@hookform/resolvers**: Validation resolvers for react-hook-form

### Development Tools
- **tsx**: TypeScript execution environment for Node.js
- **vite**: Fast build tool and development server
- **@replit/vite-plugin-runtime-error-modal**: Development error handling
- **@replit/vite-plugin-cartographer**: Development tooling for Replit environment

### Speech and Communication
- **Web Speech API**: Browser-native speech recognition and synthesis
- **embla-carousel-react**: Carousel component for UI interactions
- **date-fns**: Date utility library for formatting and manipulation

### Session Management
- **express-session**: Session middleware for Express
- **connect-pg-simple**: PostgreSQL session store for production deployments