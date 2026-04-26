# ⛪ ChurcheCabinet

> A modern church management system built with **Laravel 12**, **React**, **TypeScript**, and **MySQL** — designed to streamline church operations, organize members, manage schedules, and keep your congregation connected.

---

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [Installation](#installation)
- [Configuration](#configuration)
- [Usage](#usage)
- [Contributing](#contributing)
- [License](#license)

---

## 🌟 Overview

**ChurcheCabinet** is a full-featured church administration platform that empowers church leaders and administrators to manage their congregation efficiently. From scheduling services to notifying members and storing important documents, ChurcheCabinet brings everything under one digital roof.

---

## ✨ Features

### 📅 Add Schedule
- Create and manage church events, services, and activities
- Set recurring schedules (weekly, monthly, special occasions)
- View schedules in a clean calendar interface
- Assign responsible members or leaders to each schedule

### 👥 Add Members
- Register and manage church member profiles
- Store member information including contact details, roles, and ministry assignments
- Search, filter, and organize members by group or department
- Track membership status and history

### 💾 Backup
- Backup church data securely at any time
- Schedule automatic backups to protect against data loss
- Download and restore backups with ease
- Ensures all member records, schedules, and files are always safe

### 📁 Add File
- Upload and store important church documents (sermons, minutes, announcements)
- Organize files into folders by category or date
- Share files with specific members or the entire congregation
- Supports multiple file formats (PDF, DOCX, images, etc.)

### 🔔 Notification for Schedule
- Automatic notifications sent to members for upcoming schedules and events
- In-app and email notification support
- Members can opt in or out of specific notification types
- Reminders sent at configurable intervals before each event

---

## 🛠️ Tech Stack

| Layer        | Technology              |
|--------------|-------------------------|
| Backend      | Laravel 12 (PHP)        |
| Frontend     | React + TypeScript      |
| Database     | MySQL                   |
| Build Tool   | Vite                    |
| Styling      | Tailwind CSS            |
| Auth         | Laravel Sanctum         |
| API          | RESTful API (JSON)      |

---

## 🚀 Getting Started

### Prerequisites

Make sure you have the following installed:

- PHP >= 8.2
- Composer
- Node.js >= 18.x & npm
- MySQL >= 8.0
- Git

---

## ⚙️ Installation

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/churchecabinet.git
cd churchecabinet
```

### 2. Install PHP Dependencies

```bash
composer install
```

### 3. Install Node Dependencies

```bash
npm install
```

### 4. Set Up Environment Variables

```bash
cp .env.example .env
php artisan key:generate
```

### 5. Configure the Database

Open `.env` and update the database settings:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=churchecabinet
DB_USERNAME=your_db_user
DB_PASSWORD=your_db_password
```

### 6. Run Migrations & Seeders

```bash
php artisan migrate --seed
```

### 7. Build Frontend Assets

```bash
npm run build
```

### 8. Start the Development Server

```bash
# Terminal 1 - Laravel backend
php artisan serve

# Terminal 2 - React frontend (dev mode)
npm run dev
```

Visit `http://localhost:8000` in your browser.

---

## 🔧 Configuration

### Mail (for Schedule Notifications)

Update your `.env` for email notifications:

```env
MAIL_MAILER=smtp
MAIL_HOST=smtp.mailtrap.io
MAIL_PORT=2525
MAIL_USERNAME=your_username
MAIL_PASSWORD=your_password
MAIL_FROM_ADDRESS=noreply@churchecabinet.com
MAIL_FROM_NAME="ChurcheCabinet"
```

### File Storage

```env
FILESYSTEM_DISK=local
```

For cloud storage (e.g., AWS S3), update accordingly.

### Backup Configuration

Backups are managed via `spatie/laravel-backup`. Configure in `config/backup.php` or via `.env`:

```env
BACKUP_DISK=local
```

---

## 📖 Usage

1. **Login** as an admin to access the full dashboard.
2. Navigate to **Members** to add and manage congregation profiles.
3. Go to **Schedule** to create church events and services.
4. Use **Notifications** settings to configure automatic reminders.
5. Upload documents under **Files** for easy access by the team.
6. Run a **Backup** anytime from the settings panel to secure your data.

---

## 🤝 Contributing

Contributions are welcome! To get started:

1. Fork the repository
2. Create a new branch: `git checkout -b feature/your-feature-name`
3. Commit your changes: `git commit -m "Add your feature"`
4. Push to the branch: `git push origin feature/your-feature-name`
5. Submit a Pull Request

Please make sure your code follows the project's coding standards and includes appropriate tests.

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).

---

> Built with ❤️ for churches everywhere. May it serve your community well.
