
const SUPABASE_URL = 'https://mxektwefejnxkgollmir.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_p7ZpdwIe0elw7povFIfiEg_zTm-mSrP';

const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// 2. Page 1: Student Registration (Save to Supabase)
const registrationForm = document.getElementById('registrationForm');

if (registrationForm) {
  registrationForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const submitBtn = document.getElementById('submitBtn');
    const message = document.getElementById('message');

    submitBtn.disabled = true;
    submitBtn.textContent = 'Submitting...';

    const studentData = {
      "Student Name": document.getElementById('studentName').value.trim(),
      "Email": document.getElementById('email').value.trim(),
      "Phone": document.getElementById('phone').value.trim(),
      "Department": document.getElementById('department').value.trim(),
      "College Name": document.getElementById('collegeName').value.trim()
    };

    const { error } = await supabaseClient
      .from('students')
      .insert([studentData]);

    if (error) {
      message.style.color = 'red';
      message.textContent = 'Error: ' + error.message;
    } else {
      message.style.color = 'green';
      message.textContent = 'Student registered successfully!';
      registrationForm.reset();
    }

    submitBtn.disabled = false;
    submitBtn.textContent = 'Submit Registration';
  });
}

// 3. Page 2: Student Dashboard (Fetch & Display)
const studentTableBody = document.getElementById('studentTableBody');

async function loadStudents() {
  if (!studentTableBody) return;

  const { data, error } = await supabaseClient
    .from('students')
    .select('*');

  if (error) {
    studentTableBody.innerHTML = `<tr><td colspan="6" style="color:red; text-align:center;">Error: ${error.message}</td></tr>`;
    return;
  }

  if (!data || data.length === 0) {
    studentTableBody.innerHTML = `<tr><td colspan="6" style="text-align:center;">No students registered yet.</td></tr>`;
    return;
  }

  studentTableBody.innerHTML = '';

  data.forEach((student) => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${student["Student Name"]}</td>
      <td>${student["Email"]}</td>
      <td>${student["Phone"]}</td>
      <td>${student["Department"]}</td>
      <td>${student["College Name"]}</td>
      <td>
        <button class="delete-btn" onclick="deleteStudent('${student["Email"]}')">Delete</button>
      </td>
    `;
    studentTableBody.appendChild(row);
  });
}

// 4. Delete Student Record (Using Email)
async function deleteStudent(email) {
  const confirmDelete = confirm('Are you sure you want to delete this student?');
  if (!confirmDelete) return;

  const { error } = await supabaseClient
    .from('students')
    .delete()
    .eq('Email', email);

  if (error) {
    alert('Failed to delete: ' + error.message);
  } else {
    loadStudents(); // Refresh table after deleting
  }
}

// Dashboard பக்கம் திறக்கும்போது டேட்டாவை லோட் செய்யவும்
if (studentTableBody) {
  loadStudents();
}