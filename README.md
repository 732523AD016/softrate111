BlogSpace

BlogSpace is a technology blogging platform built using React, Vite, Node.js, Express.js and MongoDB. Users can read articles, while editors can create and manage their own blog posts. Admins have complete control over the platform, including users, articles, categories, authors and website settings.
 Getting Started

 Backend Setup

Open the terminal and navigate to the backend folder.


cd backend
npm install
cp .env.example .env


Open the .env file and configure ADMIN_EMAIL and ADMIN_PASSWORD. Keep this file private and never share it.

Run the following command to create the seven starting categories and sample tags.


npm run seed


To create the first admin account, make sure ADMIN_EMAIL and ADMIN_PASSWORD are configured in the .env file before running the seed command.

Start the backend server.


npm run dev


The backend will run at http://localhost:5000.

 Frontend Setup

Open another terminal and navigate to the frontend folder.


cd frontend/frontend
npm install
npm run dev


The frontend will run at http://localhost:5173.

User Roles

BlogSpace has three different user roles with different permissions.

User

Newly registered users receive the user role by default. They can read and explore published articles.
Editor

Editors can write, edit and delete their own articles. They can also manage categories and tags and update their own author profiles.

Admin

Admins have complete access to the platform. They can manage all articles, featured articles, users, roles, authors, contact messages and website settings, including SEO settings.

Users can be promoted through Admin and Manage Users.

Running Tests

BlogSpace includes backend and frontend tests to check the application's functionality.

 Backend Tests

Run all backend tests using Jest and Supertest.


cd backend
npm test


These tests use an in-memory MongoDB database. An internet connection is required the first time because the database package needs to be downloaded.

To run only the unit tests that do not require a database, use:


npm run test:unit

Frontend Tests

Run the frontend tests using Vitest and Testing Library.


cd frontend/frontend
npm test


### Backend Test Coverage

Backend tests cover login and cookies, roles and permissions, creating and editing articles, deleting articles, drafts, publishing, scheduled posts, pagination, search, views, categories, tags, contact messages, sitemap, robots.txt and security headers.

 One-Time Backend Commands

BlogSpace includes two additional commands for maintenance and optimization.

Reset Categories


npm run reset-categories


This command updates the categories to match the seven categories specified in the requirement document and moves existing posts to their matching categories.

 Optimize Images


npm run optimize-images


This command converts older JPG and PNG uploads into WebP format and updates the related posts and author photos.

How Login Works

BlogSpace uses an httpOnly cookie to store the authentication token. This means JavaScript running on the frontend cannot directly access the token.

Every request that changes data also sends an X-Requested-With header to help prevent cross-site request forgery attacks.

Only the user's name and role are stored in localStorage. These details are used to decide which features and options should be displayed in the frontend.

Project Structure and Important Files

Backend

The backend/controllers folder contains the main business logic of the application.

Errors are handled using HttpError and the errorMiddleware.js file inside the middleware folder.

The backend/middleware folder contains authentication checks, role permissions, image uploads, validation and error handling.

The backend/utils/imageProcessor.js file checks the actual uploaded file type, resizes images and converts them into WebP format.
 Frontend

The frontend/frontend/src/components/Seo.jsx file manages page titles, descriptions, Open Graph information and JSON-LD structured data.

Site and SEO Settings

Google Analytics ID, Google Search Console verification code, About page content, footer information and social media links can be configured through Admin and Site & SEO Settings.

Going Live

Follow these steps to deploy BlogSpace to a production environment.

Step 1: Backend Deployment

Copy the backend production environment example file and rename the copy to .env.

Fill in the required production environment variables.

Start the backend using PM2.


pm2 start server.js --name blogspace


Step 2: Frontend Deployment

Copy the frontend production environment example file and rename the copy to .env.production.

Configure the required production environment variables.

Build the frontend.


npm run build


Upload the generated dist folder to your hosting provider.

Step 3: Nginx Configuration

Use the provided deploy/nginx.conf.example file as the Nginx configuration reference.

The configuration forwards the following requests to the backend:

- Sitemap requests
- Robots.txt requests
- API requests
- Uploaded images
- Social sharing pages

Step 4: Google Analytics and Search Console

Open Admin and navigate to Site & SEO Settings.

Enter your Google Analytics ID, which starts with G-, and your Google Search Console verification code.

After deploying the website, submit your sitemap URL in Google Search Console.


Social Media Sharing

Facebook and WhatsApp do not execute JavaScript when generating link previews.

To support social media sharing, BlogSpace uses a backend route called /share/blog/:slug.

This route returns the required Open Graph metadata for each article, allowing Facebook and WhatsApp to display the correct blog title, description and image when a link is shared.

Conclusion

BlogSpace is a full-stack technology blogging platform that provides article management, authentication, role-based permissions, image optimization, SEO support, social media sharing and website administration.

The project is designed to provide a simple and organized blogging experience for readers, editors and administrators.
