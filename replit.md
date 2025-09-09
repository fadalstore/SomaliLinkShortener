# URL Bypass Tool

## Overview

A web application that automatically bypasses URL shortener verification pages (like ouo.io, adf.ly, linkvertise). Users can input shortened URLs and receive the final destination URLs without manually completing verification steps. The tool uses automated browser automation to navigate through verification processes and extract the real URLs.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript
- **UI Library**: shadcn/ui components built on Radix UI primitives
- **Styling**: Tailwind CSS with custom design system
- **State Management**: TanStack Query for server state management
- **Routing**: Wouter for lightweight client-side routing
- **Theme System**: Custom theme provider supporting light/dark modes

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **Web Automation**: Puppeteer for browser automation and link bypassing
- **API Design**: RESTful endpoints for bypass operations
- **Data Storage**: In-memory storage with interface for future database integration
- **Build System**: Vite for frontend bundling, esbuild for backend compilation

### Database Schema
- **Users Table**: Basic user management with username/password
- **Bypass Requests Table**: Tracks bypass operations with status, progress, and step-by-step logging
- **ORM**: Drizzle ORM configured for PostgreSQL with migration support
- **Current Implementation**: Memory-based storage with database-ready interfaces

### Bypass Processing System
- **Service Architecture**: Dedicated BypassService class handling different URL shortener services
- **Progress Tracking**: Real-time step-by-step progress updates with timestamps
- **Error Handling**: Comprehensive error capture and user feedback
- **Service Detection**: Automatic identification of URL shortener services
- **Browser Management**: Headless Puppeteer instances with optimized settings

### API Structure
- `POST /api/bypass` - Create new bypass request
- `GET /api/bypass/:id` - Get bypass request status and progress
- Real-time progress updates through polling mechanism
- Validation using Zod schemas for type safety

## External Dependencies

### Core Dependencies
- **@neondatabase/serverless**: PostgreSQL database driver for Neon
- **drizzle-orm**: Type-safe ORM for database operations
- **puppeteer**: Headless browser automation for bypassing verification pages
- **express**: Web framework for API endpoints
- **react**: Frontend framework
- **@tanstack/react-query**: Server state management and caching

### UI Framework
- **@radix-ui/***: Comprehensive set of unstyled, accessible UI primitives
- **tailwindcss**: Utility-first CSS framework
- **class-variance-authority**: Component variant management
- **lucide-react**: Icon library

### Development Tools
- **vite**: Frontend build tool and development server
- **tsx**: TypeScript execution for Node.js
- **@replit/vite-plugin-***: Replit-specific development enhancements
- **typescript**: Type checking and compilation

### Form and Validation
- **react-hook-form**: Form state management
- **@hookform/resolvers**: Form validation resolvers
- **zod**: Runtime type validation and schema definition
- **drizzle-zod**: Integration between Drizzle ORM and Zod validation