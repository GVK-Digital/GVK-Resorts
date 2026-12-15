# GVK Resorts site

## Run locally
1. Install Node.js 22.
2. Open a terminal in this folder and run `npm install` once.
3. Start the development site with `npm run dev -- --port 5173`.
4. Open the URL printed in the terminal. If 5173 is occupied, Vite picks another port. The homepage is `/`; pages are `/resorts`, `/experiences`, `/facilities`, `/pricing`, and `/contact`. If the enquiry API port is busy, the app automatically tries the next available port.

## Enquiry form
For now, the contact form validates the required fields and displays an on-screen confirmation: “We’ve successfully received your enquiry. Our team will reach out to you shortly.” Enquiries are not yet saved or sent to WhatsApp. Add the resort WhatsApp destination and connect the form to the backend when you are ready.

For a production build, run `npm run build`; then run `npm start`. Configure backend settings in the hosting service environment when WhatsApp delivery is connected.