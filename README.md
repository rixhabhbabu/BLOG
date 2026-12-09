# Blog Website

A full-stack blog application built using **Node.js, Express.js, MongoDB, Mongoose, EJS, and Cloudinary**.
Users can create accounts, log in, publish blogs with images, and interact with blogs through comments.

## Features

### Blog Management

* Create, read, update, and delete blogs.
* Upload blog images using Multer and Cloudinary.
* Update blog images and remove old images from Cloudinary.
* View all blogs and individual blog details.

### Comment System

* Add comments to blogs.
* Edit and delete comments.
* Display comments with author information.
* Comments are stored separately and associated with blogs using MongoDB references.

### Authentication

* User registration and login.
* Login using username or email.
* Password hashing using bcryptjs.
* Session-based authentication using Express Session.
* Logout functionality.

### Authorization

* Only the blog author can edit or delete their blog.
* Only the comment author can edit or delete their comment.
* Protected routes using authentication middleware.

### Error Handling

* Centralized error handling.
* Custom ApiError class.
* Async error handling using wrapAsync.
* Custom 404 and error pages.
* Flash messages for success and error notifications.

### Frontend

* EJS templates with EJS-Mate layouts.
* Responsive design for desktop and mobile.
* Profile pictures and author information in comments.
* Automatic flash message dismissal.

## Tech Stack

**Backend**

* Node.js
* Express.js
* MongoDB
* Mongoose

**Frontend**

* EJS
* EJS-Mate
* HTML
* CSS
* Bootstrap

**Authentication & Security**

* Express Session
* bcryptjs
* Cookie Parser
* Method Override

**Image Upload**

* Multer
* Cloudinary

## Installation

1. Clone the repository:

```
git clone https://github.com/rixhabhbabu/BLOG.git
```

2. Navigate into the project:

```
cd BLOG
```

3. Install dependencies:

```
npm install
```

4. Create a `.env` file in the project root and configure the environment variables required by the application.
5. Start the development server using the development script configured in `package.json`:

```
npm run start
```

## Environment Variables

Configure the following values according to your project's configuration:

* MongoDB connection URI
* Session secret
* Cloudinary cloud name
* Cloudinary API key
* Cloudinary API secret

Never commit your `.env` file or expose secret credentials publicly.

## Project Status

The following features have been implemented:

* Blog CRUD
* Comment CRUD
* Image uploads with Cloudinary
* User registration and login
* Session-based authentication
* Blog and comment authorization
* Error handling
* Responsive frontend

## Planned Improvements

* User profile page.
* Edit profile information.
* Change password functionality with current password verification.
* Display all blogs published by a user on their profile.
* MongoDB-backed session storage using connect-mongo.
* Additional Mongoose validation.
* Input validation and sanitization.
* Security improvements such as Helmet, rate limiting, and CSRF protection.
* Terms and Conditions.
* Privacy Policy.
* Community Guidelines.
* Production deployment and custom domain configuration.

## License

This project is currently developed as a personal learning project. A license can be added when the project is ready for public distribution.