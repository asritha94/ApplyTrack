# ApplyTrack – Job Application Tracker

ApplyTrack is a MERN stack web application designed to help job seekers organize, manage, and track their job applications in one place.

It provides a centralized dashboard to monitor application progress, manage job details, track application statuses, and schedule interviews. The application helps users keep their job search organized and stay updated throughout the recruitment process.

## Features

- **User Authentication:** Register and log in to access your personal workspace.
- **Dashboard:** View an overview of job applications and application statistics.
- **Job Application Management:** Add, view, update, and delete job applications.
- **Application Status Tracking:** Track applications through different recruitment stages, such as Applied, Under Review, Interview, Selected, and Rejected.
- **Interview Scheduling:** Schedule and manage interview details.
- **Application Activity:** View application activity and status breakdowns.
- **Form Validation:** Validate user inputs and handle invalid data.
- **Error Handling:** Display appropriate error messages for failed operations.
- **Responsive Interface:** Access the application through a clean and user-friendly interface.

## Technologies Used

### Frontend
- React.js
- Vite
- JavaScript
- HTML5
- CSS3

### Backend
- Node.js
- Express.js
- JavaScript
- REST APIs
- JWT Authentication

### Database
- MongoDB
- Mongoose

### Development and Testing Tools
- Visual Studio Code
- npm
- Postman (for API testing, if used)
- Git and GitHub
- Code0 AI development assistant

## Application Architecture

ApplyTrack follows a client-server architecture using the MERN stack.

```text
                 ApplyTrack
                      |
          +-----------+-----------+
          |                       |
     React Frontend          Express Backend
       (Vite)                     |
          |                 +-----+------+
          |                 |            |
          |              Routes      Middleware
          |                 |
          |             Controllers
          |                 |
          |               Models
          |                 |
          |              Mongoose
          |                 |
          |              MongoDB
          |
       REST API
       Requests
```

### Architecture Components

- **React:** Provides the user interface and handles user interactions.
- **Node.js:** Runs the backend JavaScript environment.
- **Express.js:** Handles API requests and application routes.
- **MongoDB:** Stores user information, job applications, and related data.
- **Mongoose:** Defines database models and manages MongoDB operations.
- **JWT:** Supports authentication and protected access.

## Project Structure

```text
Job_Application_Tracker/
│
├── client/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── .env.example
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── tests/
│   ├── server.js
│   ├── app.js
│   ├── package.json
│   └── .env.example
│
├── docs/
│   └── screenshots/
│
├── .gitignore
└── README.md
```

## Prerequisites

Make sure the following are installed:

- Node.js (version 20.19.0 or later)
- npm
- MongoDB Atlas account or a MongoDB instance
- Git
- Visual Studio Code or another code editor

## Installation and Setup

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd Job_Application_Tracker
```

Replace `YOUR_GITHUB_REPOSITORY_URL` with your actual public GitHub repository URL after creating it.

### 2. Install Backend Dependencies

```bash
cd server
npm install
```

### 3. Configure Backend Environment Variables

Create a `.env` file inside the `server` folder.

Add the following configuration:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_long_random_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173,http://127.0.0.1:5173
```

Replace the MongoDB connection string and JWT secret with your own values.

Never upload your `.env` file or database credentials to GitHub.

### 4. Configure Frontend Environment Variables

Create a `.env` file inside the `client` folder.

Add:

```env
VITE_API_URL=http://localhost:5000/api
```

### 5. Install Frontend Dependencies

Open another terminal:

```bash
cd client
npm install
```

## Running the Application

The frontend and backend must run in separate terminals.

### Start the Backend

From the `server` directory:

```bash
npm run dev
```

The backend will run at:

```text
http://localhost:5000
```

### Start the Frontend

From the `client` directory:

```bash
npm run dev
```

Open the following URL in your browser:

```text
http://localhost:5173
```

The ApplyTrack application is now ready to use.

## Testing

To run the backend test suite, open a terminal in the `server` directory and execute:

```bash
npm test
```

Additional manual testing includes:

- User registration and login.
- Adding and viewing job applications.
- Updating and deleting applications.
- Checking application status and dashboard statistics.
- Scheduling interviews.
- Testing form validation and error handling.

## Screenshots and Demonstration

Application screenshots will be available in the `docs/screenshots/` directory.

### Dashboard
![ApplyTrack Dashboard](docs/screenshots/dashboard.png)

### My Applications
![My Applications](docs/screenshots/applications.png)

### Interview Schedule
![Interview Schedule](docs/screenshots/interviews.png)

## AI Development Experience – Code0

I used Code0 as an AI development assistant during the development of ApplyTrack.

Code0 helped me with understanding the project requirements, generating development suggestions, organizing implementation tasks, and resolving development issues.

I reviewed the generated code, configured the project locally, and tested the application to verify its functionality.

### Specific Tasks Where I Used Code0

The following are the development activities to document. Keep only the tasks that accurately reflect your actual Code0 usage.

1. **Project Structure and Setup:** Used Code0 to help plan the MERN stack project structure and organize the frontend and backend components.

2. **Backend API Development:** Used Code0 for assistance with Express routes, controllers, MongoDB models, and CRUD API implementation.

3. **Frontend Development:** Used Code0 to assist with React components, dashboard layout, navigation, and job application management screens.

4. **Database Integration:** Used Code0 for guidance on MongoDB and Mongoose configuration and resolving database connection issues.

5. **Debugging and Validation:** Used Code0 to help investigate errors, improve input validation, and review application functionality.

### Independent Verification

I independently configured the MongoDB connection, installed the dependencies, started the frontend and backend, and tested the application locally.

This experience helped me understand how AI-assisted development can support software development while still requiring independent code review, debugging, and testing.

## Future Enhancements

- Email notifications for upcoming interviews.
- Calendar integration.
- Advanced job search and filtering.
- Export application reports.
- Additional analytics and progress tracking.

## Conclusion

ApplyTrack provides a simple and organized way to manage job applications and interview schedules. This project helped me gain practical experience with the MERN stack, REST API development, database integration, authentication, and AI-assisted software development.