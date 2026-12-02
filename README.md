# JobVista – Full Stack MERN Job Portal

JobVista is a full-stack job portal web application that connects job seekers with recruiters. It provides a platform where job seekers can explore job opportunities and apply for jobs, while recruiters can manage job postings and applications.

##  Features

###  Job Seeker
- User registration and login
- Browse and search jobs
- View job details
- Apply for jobs
- Upload resume using a resume URL
- Track application status
- Save jobs
- Manage personal profile

###  Recruiter
- Recruiter registration and login
- Create and manage company profile
- Post, edit and delete jobs
- View applicants
- Accept or reject applications
- Manage recruiter profile

###  Admin
- Admin dashboard
- View users, jobs and applications
- Manage platform data

##  Tech Stack

**Frontend**
- React.js
- JavaScript
- HTML5
- CSS3
- React Router DOM

**Backend**
- Node.js
- Express.js
- REST APIs
- JWT Authentication
- bcrypt

**Database**
- MongoDB
- Mongoose

**Tools**
- Git
- GitHub
- VS Code
- Postman

##  Project Structure

```text
JobVista/
│
├── backend/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── schema/
│   ├── .env
│   └── server.js
│
├── front-end/
│   ├── src/
│   ├── public/
│   └── package.json
│
├── .gitignore
└── README.md
```

## ⚙️ Installation & Setup

### 1. Clone the repository

```bash
git clone https://github.com/adarsh-kumar-tiwari/JobVista.git
```

### 2. Open the project

```bash
cd JobVista
```

### 3. Setup Backend

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

Start the backend using the start command configured in `backend/package.json`.

### 4. Setup Frontend

Open another terminal:

```bash
cd front-end
npm install
```

Create a `.env` file inside the front-end folder:

```env
VITE_API_URL=http://localhost:5000
```

Start the frontend:

```bash
npm run dev
```

Open the local URL displayed by Vite in your browser.

##  Security

- Passwords are hashed using bcrypt.
- JWT is used for authentication.
- Role-based access control is implemented.
- Environment variables are used for sensitive configuration.

## Future Enhancements

- Integration with external job APIs
- AI-based job recommendations
- Resume file upload functionality
- Deployment to cloud platforms

## Author

**Adarsh Kumar Tiwari**

- GitHub: [adarsh-kumar-tiwari](https://github.com/adarsh-kumar-tiwari)

---
If you find this project useful, consider giving it a star!