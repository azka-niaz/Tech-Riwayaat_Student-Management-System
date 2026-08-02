// --- DOM Elements ---
const studentForm = document.getElementById('student-form');
const nameInput = document.getElementById('student-name');
const rollInput = document.getElementById('roll-number');
const classInput = document.getElementById('student-class');
const ageInput = document.getElementById('student-age');
const editOriginalRoll = document.getElementById('edit-original-roll');

const formTitle = document.getElementById('form-title');
const submitBtn = document.getElementById('submit-btn');
const cancelBtn = document.getElementById('cancel-btn');

const searchInput = document.getElementById('search-input');
const studentTableBody = document.getElementById('student-table-body');
const totalStudentsCount = document.getElementById('total-students-count');
const noDataDiv = document.getElementById('no-data');

// Error Elements
const nameError = document.getElementById('name-error');
const rollError = document.getElementById('roll-error');
const classError = document.getElementById('class-error');
const ageError = document.getElementById('age-error');

// --- Local Storage Key ---
const STORAGE_KEY = 'students_management_db';

// --- State Management ---
let students = [];
let isEditing = false;

// --- Initialize App ---
document.addEventListener('DOMContentLoaded', () => {
  loadStudentsFromLocalStorage();
  renderStudentsTable(students);
  attachEventListeners();
});

// --- Local Storage Functions ---
function loadStudentsFromLocalStorage() {
  const data = localStorage.getItem(STORAGE_KEY);
  students = data ? JSON.parse(data) : [];
}

function saveStudentsToLocalStorage() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
}

// --- Event Listeners Setup ---
function attachEventListeners() {
  studentForm.addEventListener('submit', handleFormSubmit);
  cancelBtn.addEventListener('click', resetFormState);
  searchInput.addEventListener('input', handleSearch);
  
  // Real-time input error clearance
  nameInput.addEventListener('input', () => clearError(nameInput, nameError));
  rollInput.addEventListener('input', () => clearError(rollInput, rollError));
  classInput.addEventListener('input', () => clearError(classInput, classError));
  ageInput.addEventListener('input', () => clearError(ageInput, ageError));
}

// --- Validation Functions ---
function validateForm() {
  let isValid = true;

  const nameVal = nameInput.value.trim();
  const rollVal = rollInput.value.trim();
  const classVal = classInput.value.trim();
  const ageVal = parseInt(ageInput.value, 10);

  // 1. Required Fields Validation
  if (!nameVal) {
    showError(nameInput, nameError, 'Student name is required.');
    isValid = false;
  }

  if (!rollVal) {
    showError(rollInput, rollError, 'Roll number is required.');
    isValid = false;
  } else {
    // 2. Unique Roll Number Validation
    const isDuplicate = students.some(student => {
      if (isEditing && student.roll === editOriginalRoll.value) {
        return false; // Skip checking against self while editing
      }
      return student.roll.toLowerCase() === rollVal.toLowerCase();
    });

    if (isDuplicate) {
      showError(rollInput, rollError, 'Roll number must be unique.');
      isValid = false;
    }
  }

  if (!classVal) {
    showError(classInput, classError, 'Class is required.');
    isValid = false;
  }

  // 3. Age Validation (> 5)
  if (isNaN(ageVal)) {
    showError(ageInput, ageError, 'Age is required.');
    isValid = false;
  } else if (ageVal <= 5) {
    showError(ageInput, ageError, 'Age should be greater than 5.');
    isValid = false;
  }

  return isValid;
}

function showError(inputEl, errorEl, message) {
  inputEl.classList.add('input-error');
  errorEl.textContent = message;
}

function clearError(inputEl, errorEl) {
  inputEl.classList.remove('input-error');
  errorEl.textContent = '';
}

function clearAllErrors() {
  [nameInput, rollInput, classInput, ageInput].forEach(input => input.classList.remove('input-error'));
  [nameError, rollError, classError, ageError].forEach(err => err.textContent = '');
}

// --- Form Handlers ---
function handleFormSubmit(e) {
  e.preventDefault();

  if (!validateForm()) return;

  const studentData = {
    name: nameInput.value.trim(),
    roll: rollInput.value.trim(),
    class: classInput.value.trim(),
    age: parseInt(ageInput.value, 10)
  };

  if (isEditing) {
    // Update existing record
    const targetIndex = students.findIndex(s => s.roll === editOriginalRoll.value);
    if (targetIndex !== -1) {
      students[targetIndex] = studentData;
    }
  } else {
    // Add new record
    students.push(studentData);
  }

  saveStudentsToLocalStorage();
  renderStudentsTable(students);
  resetFormState();
}

function startEditStudent(rollNumber) {
  const student = students.find(s => s.roll === rollNumber);
  if (!student) return;

  isEditing = true;
  editOriginalRoll.value = student.roll;

  nameInput.value = student.name;
  rollInput.value = student.roll;
  classInput.value = student.class;
  ageInput.value = student.age;

  formTitle.innerHTML = '<i class="fa-solid fa-user-pen"></i> Edit Student';
  submitBtn.innerHTML = '<i class="fa-solid fa-rotate"></i> Update Student';
  cancelBtn.classList.remove('hidden');

  clearAllErrors();
  nameInput.focus();
}

function deleteStudent(rollNumber) {
  if (confirm(`Are you sure you want to delete student with Roll No: ${rollNumber}?`)) {
    students = students.filter(s => s.roll !== rollNumber);
    saveStudentsToLocalStorage();
    renderStudentsTable(students);

    // If currently editing the deleted student, reset the form
    if (isEditing && editOriginalRoll.value === rollNumber) {
      resetFormState();
    }
  }
}

function resetFormState() {
  studentForm.reset();
  isEditing = false;
  editOriginalRoll.value = '';
  
  formTitle.innerHTML = '<i class="fa-solid fa-user-plus"></i> Add New Student';
  submitBtn.innerHTML = '<i class="fa-solid fa-check"></i> Save Student';
  cancelBtn.classList.add('hidden');

  clearAllErrors();
}

// --- Search Handler ---
function handleSearch() {
  const query = searchInput.value.trim().toLowerCase();
  const filtered = students.filter(student => 
    student.name.toLowerCase().includes(query)
  );
  renderStudentsTable(filtered);
}

// --- Dynamic Table Rendering ---
function renderStudentsTable(listToRender) {
  studentTableBody.innerHTML = '';
  
  // Update total counter based on master array length
  totalStudentsCount.textContent = students.length;

  if (listToRender.length === 0) {
    noDataDiv.classList.remove('hidden');
    return;
  }

  noDataDiv.classList.add('hidden');

  listToRender.forEach(student => {
    const tr = document.createElement('tr');

    tr.innerHTML = `
      <td><strong>${escapeHTML(student.roll)}</strong></td>
      <td>${escapeHTML(student.name)}</td>
      <td>${escapeHTML(student.class)}</td>
      <td>${student.age}</td>
      <td class="action-cell">
        <button class="btn btn-edit" onclick="startEditStudent('${escapeHTML(student.roll)}')">
          <i class="fa-solid fa-pen-to-square"></i> Edit
        </button>
        <button class="btn btn-delete" onclick="deleteStudent('${escapeHTML(student.roll)}')">
          <i class="fa-solid fa-trash"></i> Delete
        </button>
      </td>
    `;

    studentTableBody.appendChild(tr);
  });
}

// --- Security Helper ---
function escapeHTML(str) {
  return str.replace(/[&<>'"]/g, 
    tag => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      "'": '&#39;',
      '"': '&quot;'
    }[tag] || tag)
  );
}