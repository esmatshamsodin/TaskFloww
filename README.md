Comparing changes
Choose two branches to see what’s changed or to start a new pull request. If you need to, you can also  or learn more about diff comparisons.
 
...
 
 Able to merge. These branches can be automatically merged.
Discuss and review the changes in this comparison with others. Learn about pull requests
 1 commit
 1 file changed
 1 contributor
Commits on Dec 25, 2026
Revise README with project overview and setup steps 

@EsmatShamsodin90
EsmatShamsodin90 authored 20 seconds ago
 Showing  with 64 additions and 5 deletions.
 69 changes: 64 additions & 5 deletions69  
README.md
Original file line number	Diff line number	Diff line change
@@ -1,5 +1,64 @@
1.Clone the repository
2.Navigate to the project directory
3.Install dependencies(DB)&(npm install)
4.Start the development server(npm run dev)
5.Open the application on http://localhost:5173
TaskFlow – Full-Stack Task Management Application
TaskFlow is a full-stack task management application built with Java, Spring Boot, MySQL, React and Vite. It demonstrates user authentication, a secured REST API, relational data modelling and a responsive dashboard for organising personal tasks.
Features
User registration and login with JWT-based authentication
Create, view, update and delete personal tasks
Task status, priority, category and due date
Search and filtering by task status
Dashboard with task statistics
User-specific data access: users can only access their own tasks
Responsive React frontend connected to a Spring Boot REST API
Tech Stack
Backend
Java 17
Spring Boot 3.3
Spring Web / REST API
Spring Data JPA / Hibernate
Spring Security and JWT
MySQL
Maven
Frontend
React 18
Vite
JavaScript
CSS
Lucide React icons
Project Structure
TaskFloww/
├── backend/    # Spring Boot REST API
└── frontend/   # React application
Getting Started
Prerequisites
Java 17 or newer
Maven
MySQL
Node.js and npm
1. Configure the backend
Create a MySQL database named task_manager, then set the required environment variables:
export DB_URL="jdbc:mysql://localhost:3306/task_manager?createDatabaseIfNotExist=true&useSSL=false&serverTimezone=UTC"
export DB_USERNAME="your_mysql_user"
export DB_PASSWORD="your_mysql_password"
export JWT_SECRET="a_long_random_secret_with_at_least_32_characters"
export FRONTEND_URL="http://localhost:5173"
Start the backend:
cd backend
mvn spring-boot:run
The API runs at http://localhost:8080.
2. Start the frontend
In a second terminal:
cd frontend
npm install
npm run dev
Open http://localhost:5173 in your browser.
What I Practised in This Project
Designing a relational data model for users and tasks
Building and securing REST endpoints
Implementing JWT authentication and authorisation
Connecting a React frontend to a Java backend
Validating user input and handling user-specific data
Structuring a full-stack application into frontend and backend modules
Possible Next Steps
Add automated backend and frontend tests
Add Docker support for local development
Add task reminders and calendar integration
Deploy a public demo version
Footer
© 2026 GitHub, Inc.
Footer navigation
Terms
Privacy
Security
Status
Community
Docs
Con
