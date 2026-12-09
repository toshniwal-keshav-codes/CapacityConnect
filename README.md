# CapacityConnect

**SIH26075 – Digital Capacity Building and Learning Management Portal**

CapacityConnect is a modern, responsive frontend Learning Management System (LMS) built to manage employee training, specialized courses, learning materials, online MCQ assessments, progress tracking, and digital certifications across **Admin**, **Trainer**, and **Trainee** portals.

---

## Project Overview

CapacityConnect provides a unified, role-based web portal styled with the **Warm Autumn Glow** palette (`#003049` Deep Navy, `#f77f00` Burnt Orange, `#fcbf49` Golden Yellow, `#d62828` Crimson Red, `#eae2b7` Warm Beige) for a clean, institutional training experience.

All three dashboards operate without a backend using a shared client-side `localStorage` data store (`capacity_connect_db_v1`), ensuring real-time data synchronization across roles (for example, courses published by Trainers appear for Trainees to enroll in and for Admins to monitor).

---

## Main Features

- **Public Landing & Auth Flow**
  - Landing page (`/`) with Hero section, Features overview, live Course Catalog preview, How It Works steps, and Footer.
  - Role-based Login (`/login`) with one-click demo access (`Admin`, `Trainer`, `Trainee`), Remember Me, and Forgot Password modal.
  - Employee Registration (`/register`) creating `Pending` accounts until verified and approved by an Admin.
- **Admin Dashboard (`/admin/dashboard`)**
  - Overview with 6 KPI cards, Recharts enrollment & completion charts, pending user approvals, popular courses, and recent activity logs.
  - User Management (search, filter, paginate, approve/reject, add/edit/delete, view profile).
  - Course Management, Trainer Management, Enrollment Monitoring, and Assessment Statistics.
  - Reports & Analytics with date filters and **CSV export**.
  - Targeted Announcements and Portal Settings (including factory data reset).
- **Trainer Dashboard (`/trainer/dashboard`)**
  - Overview with course/trainee metrics, Recharts enrollment & performance charts, recent submissions, and notifications.
  - Course creation (Save as Draft or Publish) and course editing/deletion.
  - Learning Materials management (add/organize PDFs, PPTs, SOP documents, and video links by course and module).
  - Online MCQ Assessment & Question Bank builder.
  - Trainee Management and Performance Reports.
- **Trainee Dashboard (`/trainee/dashboard`)**
  - Overview with enrolled/completed stats, progress chart, recently accessed courses, and upcoming deadlines.
  - Browse Courses with search, category filter, sorting, and duplicate-enrollment prevention.
  - Dedicated Course Learning interface with module/lesson sidebar, media/document viewer, Previous/Next navigation, and automatic progress calculation.
  - Timed single-question-at-a-time MCQ Assessment runner with question navigator, confirmation dialog, auto-scoring, and answer key review.
  - My Progress analytics and automatic **Digital Certificate** generation with printable/PDF-ready layout (`@media print`).

---

## Technologies Used

- **React 18** (`react`, `react-dom`)
- **Vite** (`vite`, `@vitejs/plugin-react`)
- **Tailwind CSS** (`tailwindcss`, `postcss`, `autoprefixer`)
- **React Router DOM** (`react-router-dom`)
- **Lucide React** (`lucide-react`)
- **Recharts** (`recharts`)
- **Browser `localStorage`** for client-side state persistence

---

## Installation Instructions

### Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher recommended) and npm

### Setup
1. Clone the repository:
   ```bash
   git clone https://github.com/<your-username>/CapacityConnect.git
   cd CapacityConnect
   ```
   *(If working directly inside the local `AAT` folder, open a terminal in `AAT`.)*

2. Install dependencies:
   ```bash
   npm install
   ```
   > **Windows PowerShell note:** If script execution policy blocks `npm`, run `npm.cmd install` instead.

---

## Running the Project Locally

1. Start the Vite development server:
   ```bash
   npm run dev
   ```
   *(Or `npm.cmd run dev` on Windows PowerShell if needed.)*

2. Open the local URL shown in your terminal (by default `http://localhost:5173/`) in your browser.

3. Build for production (optional):
   ```bash
   npm run build
   npm run preview
   ```

### Demo Credentials (Client-Side Simulation)
On `/login`, you can use the one-click **Demo Admin**, **Demo Trainer**, or **Demo Trainee** buttons, or sign in manually using password `password123`:

- **Admin:** `admin@capacityconnect.gov.in`
- **Trainer:** `vikram.nair@capacityconnect.gov.in`
- **Trainee:** `aarav.sharma@capacityconnect.gov.in`

---

## Project Folder Structure

```text
AAT/
├── index.html
├── package.json
├── package-lock.json
├── postcss.config.js
├── tailwind.config.js
├── vite.config.js
├── .gitignore
├── README.md
└── src/
    ├── App.jsx
    ├── index.css
    ├── main.jsx
    ├── components/
    │   ├── AnnouncementsFeed.jsx
    │   ├── BrandLogo.jsx
    │   ├── ConfirmDialog.jsx
    │   ├── CourseThumbnail.jsx
    │   ├── DashboardLayout.jsx
    │   ├── EmptyState.jsx
    │   ├── Modal.jsx
    │   ├── ProfilePanel.jsx
    │   ├── ProtectedRoute.jsx
    │   ├── StatCard.jsx
    │   └── StatusBadge.jsx
    ├── context/
    │   ├── DataContext.jsx
    │   └── ToastContext.jsx
    ├── data/
    │   └── seedData.js
    └── pages/
        ├── LandingPage.jsx
        ├── LoginPage.jsx
        ├── RegisterPage.jsx
        ├── admin/
        │   ├── AdminAnnouncements.jsx
        │   ├── AdminAssessments.jsx
        │   ├── AdminCourseManagement.jsx
        │   ├── AdminDashboard.jsx
        │   ├── AdminEnrollmentManagement.jsx
        │   ├── AdminOverview.jsx
        │   ├── AdminReportsAnalytics.jsx
        │   ├── AdminSettings.jsx
        │   ├── AdminTrainerManagement.jsx
        │   └── AdminUserManagement.jsx
        ├── trainee/
        │   ├── TraineeAssessments.jsx
        │   ├── TraineeBrowseCourses.jsx
        │   ├── TraineeCertificates.jsx
        │   ├── TraineeDashboard.jsx
        │   ├── TraineeLearningMaterials.jsx
        │   ├── TraineeLearningPage.jsx
        │   ├── TraineeMyLearning.jsx
        │   ├── TraineeMyProgress.jsx
        │   └── TraineeOverview.jsx
        └── trainer/
            ├── TrainerAssessments.jsx
            ├── TrainerCreateCourse.jsx
            ├── TrainerDashboard.jsx
            ├── TrainerLearningMaterials.jsx
            ├── TrainerMyCourses.jsx
            ├── TrainerOverview.jsx
            ├── TrainerPerformanceReports.jsx
            └── TrainerTraineeManagement.jsx
```
