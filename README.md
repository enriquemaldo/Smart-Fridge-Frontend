# Smart Fridge & Receipt AI Frontend
This is a React-based frontend application designed to provide a modern, intuitive interface for the Smart Fridge system. It allows users to visualize their food inventory, upload receipts for AI analysis, and receive personalized meal recommendations based on their dietary goals.

## 1. Project Architecture & File Functions

### Architecture Diagram
```
+---------------------+           +------------------------------------------+
|  Client (Frontend)  |  <---->   |            FastAPI (Backend)             |
+---------------------+           +------------------------------------------+

           |
   [ React Components ]
+----------------------------+    +-------------------------+
| - Auth.jsx                 |    |      [ Core Logic ]     |
| - FridgeDashboard.jsx      |    +-------------------------+
| - ReceiptUpload.jsx        |    | - api.js (Axios Config) |
| - App.jsx (Routing/Layout) |    | - index.css (Tailwind)  |
+----------------------------+    +-------------------------+

           |
   [ UI/UX Libraries ]
+----------------------------+
| - Tailwind CSS (Styling)   |
| - Lucide React (Icons)     |
| - Axios (API Requests)     |
+----------------------------+
```

### File Descriptions
- **`App.jsx`**: The root component that manages global state (authentication tokens) and handles conditional rendering between the Login screen and the main Dashboard views.
- **`api.js`**: Centralized Axios configuration. It includes a request interceptor that automatically attaches the JWT stored in localStorage to the Authorization header for all outgoing requests.
- **`components/Auth.jsx`**: Manages the user authentication lifecycle, providing interfaces for both registration and login.
- **`components/FridgeDashboard.jsx`**: The primary user interface. It displays the current inventory list and features the "AI Chef" module for generating goal-based recipes.
- **`components/ReceiptUpload.jsx`**: Handles the multi-step receipt processing flow: file selection, uploading to the AI engine, and the manual verification table for correcting OCR results.
- **`index.css`**: Contains the Tailwind CSS directives and custom styling for scrollbars and smooth UI transitions.

---

## 2. Component Integration (API Mapping)

### The frontend components map directly to the Backend Business APIs as follows:
| Component | Backend Endpoint | Method | Trigger |
| :--- | :--- | :--- | :--- | :--- |
| Auth | /auth/register | POST | "Sign Up" button click |
| Auth | /auth/login | POST | "Login" button click |
| ReceiptUpload | /receipts/analyses | POST | File selection (Multipart/form-data) |
| ReceiptUpload | /inventories | POST | "Confirm & Sync" after manual review |
| FridgeDashboard | /inventories | GET | Initial page load (useEffect) |
| FridgeDashboard | /inventories | PATCH | Manual "Edit" save button |
| FridgeDashboard | /inventories | DELETE | "Trash" icon click |
| FridgeDashboard | /inventories/recommendations | POST | "Ask AI" button with user_goal |

---

## 3. Installation & Local Setup

### Prerequisites

- Node.js (v18.0.0 or higher)
- npm (v9.0.0 or higher)

### Setup Steps

1. **Navigate to the directory**: cd smart-fridge-frontend
2. **Install Dependencies**: npm install
3. **Verify API Configuration**: Open src/api.js and ensure the baseURL matches your local Backend address (default is http://127.0.0.1:8000).
4. **Start the Development Server**: npm start
The application will be accessible at http://localhost:3000.

---

## 4. Authentication Flow

### The frontend implements a Stateless JWT flow:
1. User provides credentials via Auth.jsx.
2. On success, the backend returns an access_token.
3. The token is saved to localStorage.setItem('token', token).
4. api.js intercepts all subsequent requests to include: headers: { "Authorization": token }.
5. On Logout, localStorage.clear() is called, and the app reverts to the Login state.

---

## 5. Styling & Themes

### This project leverages Tailwind CSS for a responsive, utility-first design.
- Icons: Provided by lucide-react.
- Fonts: Optimized for system sans-serif stacks with tracking-tight headings.
- Colors: Primarily uses a blue/indigo palette for the dashboard and a yellow accent for AI-generated content.
To modify the theme or add new colors, update the tailwind.config.js file in the root directory.

---

## Final Checklist
- Backend server running at http://localhost:8000
- PostgreSQL service started
- .env file configured with correct DB credentials