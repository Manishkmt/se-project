# College Management System - Vercel Deployment

## 🚀 Quick Deploy to Vercel

### Prerequisites
- Vercel account (sign up at [vercel.com](https://vercel.com))
- Vercel CLI installed: `npm i -g vercel`

### Deployment Steps

#### Option 1: Using Vercel CLI (Recommended)

1. **Navigate to the project folder:**
   ```bash
   cd college-management-vercel
   ```

2. **Login to Vercel:**
   ```bash
   vercel login
   ```

3. **Deploy:**
   ```bash
   vercel --prod
   ```

#### Option 2: Using Vercel Dashboard

1. Go to [vercel.com/new](https://vercel.com/new)
2. Import this folder
3. Click "Deploy"

### 📦 What's Included

- ✅ Frontend (React + Vite + Tailwind CSS)
- ✅ Backend API (Serverless Functions)
- ✅ Optimized for Vercel (< 20MB)
- ✅ CORS enabled
- ✅ All configuration files

### 🛠 Project Structure

```
college-management-vercel/
├── src/                    # Frontend source code
├── api/                    # Serverless API functions
│   ├── routes/            # API route handlers
│   └── data/              # JSON data storage
├── index.html             # Entry point
├── package.json           # Dependencies
├── vercel.json            # Vercel configuration
├── vite.config.js         # Vite configuration
└── tailwind.config.js     # Tailwind configuration
```

### 📊 Features

- **Student Management** - Add, edit, delete, search students
- **Faculty Management** - Manage faculty profiles
- **Course Management** - Handle course catalog
- **Fee Management** - Track payments and outstanding fees
- **Attendance Management** - Mark and track attendance
- **Exam Management** - Record and manage exam results

### 🔧 Environment Variables (Optional)

If you need to add environment variables in Vercel:
1. Go to Project Settings → Environment Variables
2. Add any required variables

### 📝 Post-Deployment

After deployment, your app will be live at:
```
https://your-project-name.vercel.app
```

### 🎯 Local Development

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build
```

### 🆘 Troubleshooting

- **Build fails**: Check package.json scripts
- **API not working**: Verify vercel.json configuration
- **CORS errors**: API functions include CORS headers

### 📄 License

MIT License - College Management System Project
