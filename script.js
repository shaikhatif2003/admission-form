/*
  Admission Form with frontend validation + Firebase Storage/Firestore.

  Setup steps:
  1) Create a Firebase project.
  2) Enable Firestore Database.
  3) Enable Firebase Storage.
  4) Create a Web app and paste config in firebase-backend.js.

  IMPORTANT:
  - This code expects Firebase v9+ (modular) libraries loaded via ES modules.
  - We'll upload selected documents to Storage and store form data in Firestore.
*/

import { collection, addDoc, serverTimestamp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';
import { ref, uploadBytes, getDownloadURL } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-storage.js';

import { db, storage } from './firebase-backend.js';

// -------------------- Helpers --------------------
const form = document.getElementById('admissionForm');
const statusEl = document.getElementById('formStatus');
const submitBtn = document.getElementById('submitBtn');


function setStatus(message, type) {
  statusEl.hidden = false;
  statusEl.classList.remove('status--success', 'status--error');
  statusEl.classList.add(type === 'success' ? 'status--success' : 'status--error');
  statusEl.textContent = message;
}

function setFieldError(fieldName, message) {
  const errorEl = document.querySelector(`[data-error-for="${fieldName}"]`);
  if (!errorEl) return;
  errorEl.textContent = message || '';
}

function clearAllErrors() {
  const errorEls = document.querySelectorAll('[data-error-for]');
  errorEls.forEach(el => (el.textContent = ''));
}

function isValidEmail(email) {
  // Simple email pattern: enough for beginner validation
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function isValidPhone(phone) {
  // Accepts +, digits, spaces, dashes, parentheses
  // Example: +1 555 123 4567
  return /^[+]?[(]?[0-9]{1,4}[)]?[-\s./0-9]*$/.test(phone) && phone.replace(/[^0-9]/g, '').length >= 8;
}

function todayISO() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

// Set min DOB to avoid impossible future dates.
(function setDOBMin() {
  const dob = document.getElementById('dob');
  dob.max = todayISO();
})();

function getFormData() {
  const formData = new FormData(form);

  return {
    fullName: String(formData.get('fullName') || '').trim(),
    email: String(formData.get('email') || '').trim(),
    phone: String(formData.get('phone') || '').trim(),
    dob: String(formData.get('dob') || '').trim(),
    gender: String(formData.get('gender') || '').trim(),
    address: String(formData.get('address') || '').trim(),
    course: String(formData.get('course') || '').trim(),
    // files: handled separately
  };
}

async function uploadDocuments(files) {
  // Upload files to Storage under admissions/{timestamp}/filename
  const uploadedUrls = [];
  const basePath = `admissions/${Date.now()}`;

  for (const file of files) {
    // Basic size guard (~5MB recommended, but not enforced server-side)
    const maxBytes = 5 * 1024 * 1024;
    if (file.size > maxBytes) {
      throw new Error(`File too large: ${file.name}. Max allowed ~5MB.`);
    }

    const storageRef = ref(storage, `${basePath}/${file.name}`);
    await uploadBytes(storageRef, file);
    const url = await getDownloadURL(storageRef);
    uploadedUrls.push({
      name: file.name,
      type: file.type,
      size: file.size,
      path: storageRef.fullPath,
      url
    });
  }

  return uploadedUrls;
}

function validate() {
  clearAllErrors();
  let ok = true;

  const data = getFormData();

  if (!data.fullName) {
    setFieldError('fullName', 'Full name is required.');
    ok = false;
  }

  if (!data.email) {
    setFieldError('email', 'Email is required.');
    ok = false;
  } else if (!isValidEmail(data.email)) {
    setFieldError('email', 'Enter a valid email address.');
    ok = false;
  }

  if (!data.phone) {
    setFieldError('phone', 'Phone number is required.');
    ok = false;
  } else if (!isValidPhone(data.phone)) {
    setFieldError('phone', 'Enter a valid phone number.');
    ok = false;
  }

  if (!data.dob) {
    setFieldError('dob', 'Date of birth is required.');
    ok = false;
  }

  if (!data.gender) {
    setFieldError('gender', 'Please select a gender.');
    ok = false;
  }

  if (!data.course) {
    setFieldError('course', 'Please select a course.');
    ok = false;
  }

  if (!data.address) {
    setFieldError('address', 'Address is required.');
    ok = false;
  }

  const files = form.querySelector('#documents').files;
  if (!files || files.length === 0) {
    setFieldError('documents', 'Please upload at least one document.');
    ok = false;
  }

  return ok;
}

// -------------------- Submit --------------------
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!validate()) return;

  const filesInput = form.querySelector('#documents');
  const files = filesInput.files ? Array.from(filesInput.files) : [];

  const payload = getFormData();

  submitBtn.disabled = true;
  setStatus('Submitting...', 'success');

  try {
    // Upload docs first
    const documents = await uploadDocuments(files);

    // Then store form data in Firestore. The admissions collection is created
    // automatically the first time this write succeeds.
    const docRef = await addDoc(collection(db, 'admissions'), {
      ...payload,
      documents,
      status: 'new',
      createdAt: serverTimestamp()
    });

    setStatus(`Submitted successfully. Application ID: ${docRef.id}`, 'success');
    form.reset();
  } catch (err) {
    console.error(err);
    setStatus(`Submission failed. ${err?.message || 'Try again.'}`, 'error');
  } finally {
    submitBtn.disabled = false;
  }
});

form.addEventListener('reset', () => {
  clearAllErrors();
  statusEl.hidden = true;
});

