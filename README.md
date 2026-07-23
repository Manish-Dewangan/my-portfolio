# 👨‍💻 My Portfolio

A personal portfolio website built with a **React + Vite** frontend, beautifully animated with **Framer Motion**, and styled using **Tailwind CSS**.

## 📸 Project Preview

<!-- Add your screenshots here. The tags below are placeholders matching the reference structure. -->
<img width="1917" height="907" alt="1st" src="https://github.com/user-attachments/assets/9f21a1df-64d8-4d3f-8b25-ee0d9796035f" />

  ---
  
<img width="1917" height="911" alt="2nd" src="https://github.com/user-attachments/assets/549d37a3-8262-4e35-9540-1eae09b28c0b" />

  ---
  
<img width="1917" height="911" alt="3rd" src="https://github.com/user-attachments/assets/bc790b8e-2f0b-4fb2-8bd6-cb5f6de04147" />

  ---
  
  <img width="1917" height="911" alt="4th" src="https://github.com/user-attachments/assets/7f5d4dc5-0b02-4f55-93e7-5ceaed24e2e6" />


## 📂 Project Structure

- `src/components/` - Reusable UI components.
- `src/sections/` - Major page sections including:
  - `Home.jsx`
  - `About.jsx`
  - `Skills.jsx`
  - `Projects.jsx`
  - `Education.jsx`
  - `Certificates.jsx`
  - `Achievements.jsx`
  - `Contact.jsx`
- `src/assets/` - Static assets like images and icons.

## ✨ Features

- **Modern UI/UX**: Clean, responsive, and aesthetically pleasing design built with Tailwind CSS.
- **Smooth Animations**: Interactive elements and page transitions powered by Framer Motion and DotLottie.
- **Dynamic Routing**: Client-side navigation handled by React Router DOM.
- **Contact Form Integration**: Fully functional contact form using EmailJS to send messages directly to your inbox.
- **Comprehensive Sections**: Detailed presentation of skills, education, certificates, achievements, and past projects.

## 🛠 Prerequisites

Ensure you have the following installed and configured before proceeding:

- Node.js 18+ or compatible LTS version
- npm

## 🚀 Setup

### Frontend Setup

Navigate to the project directory and install dependencies:

```bash
npm install
```

Create a `.env` file in the root of the project to add your configuration (for example, EmailJS):

```env
VITE_EMAILJS_SERVICE_ID=your_emailjs_service_id
VITE_EMAILJS_TEMPLATE_ID=your_emailjs_template_id
VITE_EMAILJS_PUBLIC_KEY=your_emailjs_public_key
```

Start the client development server:

```bash
npm run dev
```

Open the local Vite URL shown in the terminal (typically `http://localhost:5173`).

## 📝 Notes

- Ensure you replace the placeholder screenshot URLs in the **Project Preview** section with your actual image links.
- The EmailJS environment variables are necessary for the `Contact.jsx` form to work. You can get these keys by creating a free account at [EmailJS](https://www.emailjs.com/).

## 📄 License

This project does not include a license file. Add one if you want to share or publish the code.
