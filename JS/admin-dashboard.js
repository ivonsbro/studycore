/* =========================================
   STUDYCORE ADMIN DASHBOARD
========================================= */


/* =========================================
   DEFAULT DATA
========================================= */

const departments = [
    "Computer Science",
    "Commerce",
    "Mathematics",
    "Physics",
    "English"
];

const courses = [
    "Computer Science",
    "Commerce",
    "Mathematics",
    "Physics",
    "English",
    "Computer Applications"
];


/* =========================================
   STORAGE
========================================= */

let students = [];

let staff = [];


/* =========================================
   SAVE
========================================= */

async function saveData() {
    try {
        const response = await fetch("/api/data", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ students, staff })
        });
        if (!response.ok) throw new Error("Database save failed");
    } catch (error) {
        console.error(error);
        alert("Could not save to the database. Ensure StudyCore is opened through the FastAPI server.");
    }
}


/* =========================================
   LOCAL IMAGE UPLOAD
========================================= */

function readImageFile(file) {
    return new Promise((resolve, reject) => {
        if (!file) return resolve("");

        if (!file.type.startsWith("image/")) {
            return reject(new Error("Please select a valid image file."));
        }

        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error("Unable to read the image."));
        reader.readAsDataURL(file);
    });
}

function setupImagePreview(inputId, previewId) {
    const input = document.getElementById(inputId);
    const preview = document.getElementById(previewId);

    if (!input || !preview) return;

    input.addEventListener("change", function () {
        const file = this.files[0];
        if (!file) return;

        if (!file.type.startsWith("image/")) {
            alert("Please select a valid image file.");
            this.value = "";
            preview.hidden = true;
            return;
        }

        const reader = new FileReader();

        reader.onload = function (event) {
            preview.src = event.target.result;
            preview.hidden = false;
        };

        reader.readAsDataURL(file);
    });
}

setupImagePreview("studentPhoto", "studentPhotoPreview");
setupImagePreview("staffPhoto", "staffPhotoPreview");

/* =========================================
   AUTH CHECK
========================================= */

if (
    localStorage.getItem("studycoreRole") !== "admin"
) {

    window.location.href = "login.html";
}


/* =========================================
   NAVIGATION
========================================= */

const navItems =
    document.querySelectorAll(".nav-item");

const sections =
    document.querySelectorAll(".dashboard-section");

const pageTitle =
    document.getElementById("pageTitle");


navItems.forEach(item => {

    item.addEventListener("click", function () {

        const section =
            this.dataset.section;

        showSection(section);

    });

});


function showSection(sectionName) {

    sections.forEach(section => {

        section.classList.remove("active");

    });


    navItems.forEach(item => {

        item.classList.remove("active");

    });


    const target =
        document.getElementById(sectionName);

    if (target) {
        target.classList.add("active");
    }


    const nav =
        document.querySelector(
            `[data-section="${sectionName}"]`
        );

    if (nav) {
        nav.classList.add("active");
    }


    const titles = {

        overview: "Dashboard Overview",

        students: "Student Management",

        staff: "Staff Management",

        settings: "Settings"

    };

    pageTitle.textContent =
        titles[sectionName] || "Dashboard";
}


/* =========================================
   OVERVIEW
========================================= */

function updateOverview() {

    document.getElementById(
        "totalStudents"
    ).textContent = students.length;


    document.getElementById(
        "totalStaff"
    ).textContent = staff.length;


    document.getElementById(
        "totalCourses"
    ).textContent = courses.length;


    const usedDepartments =
        new Set(
            students.map(student =>
                student.department
            )
        );

    document.getElementById(
        "totalDepartments"
    ).textContent =
        usedDepartments.size || departments.length;


    /*
       Attendance demo

       Later this can be calculated
       from an actual attendance table.
    */

    document.getElementById(
        "totalAttendance"
    ).textContent = "85%";


    renderRecentStudents();
}


/* =========================================
   RECENT STUDENTS
========================================= */

function renderRecentStudents() {

    const container =
        document.getElementById(
            "recentStudents"
        );

    if (students.length === 0) {

        container.innerHTML =
            `<p class="empty-message">
                No students added yet.
            </p>`;

        return;
    }


    const recent =
        [...students]
            .reverse()
            .slice(0, 5);


    container.innerHTML =
        recent.map(student => `

        <div style="
            display:flex;
            align-items:center;
            gap:12px;
            padding:12px 0;
            border-bottom:1px solid #eee;
        ">

            <img
                src="${student.photo || '../IMAGES/logo.png'}"
                style="
                    width:40px;
                    height:40px;
                    border-radius:50%;
                    object-fit:cover;
                "
            >

            <div>

                <strong>
                    ${student.name}
                </strong>

                <p style="
                    font-size:11px;
                    color:#64748b;
                    margin-top:3px;
                ">
                    ${student.department}
                </p>

            </div>

        </div>

    `).join("");
}


/* =========================================
   STUDENT TABLE
========================================= */

function renderStudents(search = "") {

    const tbody =
        document.getElementById(
            "studentTableBody"
        );


    const filtered =
        students.filter(student =>

            student.name
                .toLowerCase()
                .includes(search.toLowerCase())

        );


    if (filtered.length === 0) {

        tbody.innerHTML = `
            <tr>
                <td colspan="8"
                    style="text-align:center;">
                    No students found.
                </td>
            </tr>
        `;

        return;
    }


    tbody.innerHTML =
        filtered.map(student => `

        <tr>

            <td>

                <img
                    class="profile-img"
                    src="${student.photo || '../IMAGES/logo.png'}"
                >

            </td>

            <td>
                <strong>
                    ${student.name}
                </strong>
            </td>

            <td>${student.age}</td>

            <td>${student.gender}</td>

            <td>${student.department}</td>

            <td>${student.phone || "-"}</td>

            <td>${student.bloodGroup || "-"}</td>

            <td>

                <button
                    class="action-btn view-btn"
                    onclick="viewStudent(${student.id})">

                    <i class="fa-solid fa-eye"></i>

                </button>

                <button
                    class="action-btn edit-btn"
                    onclick="editStudent(${student.id})">

                    <i class="fa-solid fa-pen"></i>

                </button>

                <button
                    class="action-btn delete-btn"
                    onclick="deleteStudent(${student.id})">

                    <i class="fa-solid fa-trash"></i>

                </button>

            </td>

        </tr>

    `).join("");
}


/* =========================================
   STUDENT SEARCH
========================================= */

document.getElementById(
    "studentSearch"
).addEventListener("input", function () {

    renderStudents(this.value);

});


/* =========================================
   OPEN STUDENT MODAL
========================================= */

function openStudentModal() {
    document.getElementById('studentPhoto').value = '';
    document.getElementById('studentPhotoData').value = '';
    document.getElementById('studentPhotoPreview').src = '';
    document.getElementById('studentPhotoPreview').hidden = true;


    document.getElementById(
        "studentModal"
    ).classList.add("show");

    document.getElementById(
        "studentModalTitle"
    ).textContent = "Add Student";

    document.getElementById(
        "studentForm"
    ).reset();

    document.getElementById(
        "studentId"
    ).value = "";

}


/* =========================================
   CLOSE STUDENT MODAL
========================================= */

function closeStudentModal() {

    document.getElementById(
        "studentModal"
    ).classList.remove("show");

}


/* =========================================
   SAVE STUDENT
========================================= */

document.getElementById(
    "studentForm"
).addEventListener("submit", async function (event) {

    event.preventDefault();


    const id =
        document.getElementById(
            "studentId"
        ).value;


    const file =
        document.getElementById(
            "studentPhoto"
        ).files[0];

    if (file) {
        try {
            document.getElementById(
                "studentPhotoData"
            ).value =
                await readImageFile(file);
        } catch (error) {
            alert(error.message);
            return;
        }
    }


    const studentData = {

        id: id
            ? Number(id)
            : Date.now(),

        photo:
            document.getElementById(
                "studentPhotoData"
            ).value,

        name:
            document.getElementById(
                "studentName"
            ).value.trim(),

        age:
            document.getElementById(
                "studentAge"
            ).value,

        gender:
            document.getElementById(
                "studentGender"
            ).value,

        dob:
            document.getElementById(
                "studentDob"
            ).value,

        fatherName:
            document.getElementById(
                "studentFather"
            ).value,

        motherName:
            document.getElementById(
                "studentMother"
            ).value,

        phone:
            document.getElementById(
                "studentPhone"
            ).value,

        bloodGroup:
            document.getElementById(
                "studentBlood"
            ).value,

        department:
            document.getElementById(
                "studentDepartment"
            ).value,

        address:
            document.getElementById(
                "studentAddress"
            ).value

    };


    if (id) {

        const index =
            students.findIndex(
                student =>
                    student.id === Number(id)
            );

        if (index !== -1) {

            students[index] =
                studentData;

        }

    } else {

        students.push(studentData);

    }


    saveData();

    closeStudentModal();

    renderStudents();

    updateOverview();

});


/* =========================================
   EDIT STUDENT
========================================= */

function editStudent(id) {

    const student =
        students.find(
            student =>
                student.id === id
        );

    if (!student) return;


    document.getElementById(
        "studentModal"
    ).classList.add("show");


    document.getElementById(
        "studentModalTitle"
    ).textContent =
        "Edit Student";


    document.getElementById(
        "studentId"
    ).value = student.id;


    document.getElementById(
        "studentPhoto"
    ).value = student.photo || "";


    document.getElementById(
        "studentName"
    ).value = student.name;


    document.getElementById(
        "studentAge"
    ).value = student.age;


    document.getElementById(
        "studentGender"
    ).value = student.gender;


    document.getElementById(
        "studentDob"
    ).value = student.dob || "";


    document.getElementById(
        "studentFather"
    ).value = student.fatherName || "";


    document.getElementById(
        "studentMother"
    ).value = student.motherName || "";


    document.getElementById(
        "studentPhone"
    ).value = student.phone || "";


    document.getElementById(
        "studentBlood"
    ).value = student.bloodGroup || "";


    document.getElementById(
        "studentDepartment"
    ).value = student.department;


    document.getElementById(
        "studentAddress"
    ).value = student.address || "";

}


/* CLEAR DETAILS WINDOW */
function showDetailsModal(title, photo, fields) {
    let modal = document.getElementById("detailsViewModal");
    if (!modal) {
        modal = document.createElement("div");
        modal.id = "detailsViewModal";
        modal.className = "details-view-modal";
        modal.innerHTML = '<div class="details-view-box" role="dialog" aria-modal="true"><button class="details-view-close" type="button" aria-label="Close" onclick="closeDetailsModal()">×</button><div class="details-view-content"></div></div>';
        document.body.appendChild(modal);
        modal.addEventListener("click", event => { if (event.target === modal) closeDetailsModal(); });
    }
    const content = modal.querySelector(".details-view-content");
    const safe = value => String(value ?? "-").trim() || "-";
    content.innerHTML = '<div class="details-view-heading"><img class="details-view-photo" src="' +
        (photo || "../IMAGES/logo.png") + '" onerror="this.onerror=null;this.src=\'../IMAGES/logo.png\'"><div><h2></h2><p>Complete information</p></div></div><div class="details-view-grid"></div>';
    content.querySelector("h2").textContent = title;
    const grid = content.querySelector(".details-view-grid");
    fields.forEach(([label, value]) => {
        const item = document.createElement("div");
        item.className = "details-view-item";
        const name = document.createElement("span"); name.textContent = label;
        const detail = document.createElement("strong"); detail.textContent = safe(value);
        item.append(name, detail); grid.appendChild(item);
    });
    modal.classList.add("show");
}
function closeDetailsModal() {
    const modal = document.getElementById("detailsViewModal");
    if (modal) modal.classList.remove("show");
}

/* =========================================
   VIEW STUDENT
========================================= */

function viewStudent(id) {
    const student = students.find(student => student.id === id);
    if (!student) return;
    showDetailsModal("Student Details", student.photo, [
        ["Name", student.name], ["Age", student.age], ["Gender", student.gender],
        ["Father Name", student.fatherName], ["Mother Name", student.motherName],
        ["Department", student.department], ["Phone", student.phone],
        ["Blood Group", student.bloodGroup], ["Date of Birth", student.dob],
        ["Address", student.address]
    ]);
}


/* =========================================
   DELETE STUDENT
========================================= */

function deleteStudent(id) {

    const student =
        students.find(
            student =>
                student.id === id
        );

    if (!student) return;


    const confirmDelete =
        confirm(
            `Delete ${student.name}?`
        );


    if (!confirmDelete) return;


    students =
        students.filter(
            student =>
                student.id !== id
        );


    saveData();

    renderStudents();

    updateOverview();
}


/* =========================================
   STAFF TABLE
========================================= */

function renderStaff() {

    const tbody =
        document.getElementById(
            "staffTableBody"
        );


    if (staff.length === 0) {

        tbody.innerHTML = `
            <tr>
                <td colspan="8"
                    style="text-align:center;">
                    No staff members found.
                </td>
            </tr>
        `;

        return;
    }


    tbody.innerHTML =
        staff.map(member => `

        <tr>

            <td>

                <img
                    class="profile-img"
                    src="${member.photo || '../IMAGES/logo.png'}"
                >

            </td>

            <td>
                <strong>
                    ${member.name}
                </strong>
            </td>

            <td>${member.age}</td>

            <td>${member.gender}</td>

            <td>${member.department}</td>

            <td>${member.phone || "-"}</td>

            <td>${member.username}</td>

            <td>

                <button
                    class="action-btn view-btn"
                    onclick="viewStaff(${member.id})">

                    <i class="fa-solid fa-eye"></i>

                </button>

                <button
                    class="action-btn edit-btn"
                    onclick="editStaff(${member.id})">

                    <i class="fa-solid fa-pen"></i>

                </button>

                <button
                    class="action-btn delete-btn"
                    onclick="deleteStaff(${member.id})">

                    <i class="fa-solid fa-trash"></i>

                </button>

            </td>

        </tr>

    `).join("");
}


function viewStaff(id) {
    const member = staff.find(member => member.id === id);
    if (!member) return;
    showDetailsModal("Staff Details", member.photo, [
        ["Name", member.name], ["Age", member.age], ["Gender", member.gender],
        ["Department", member.department], ["Phone", member.phone],
        ["Address", member.address], ["Username", member.username],
        ["Blood Group", member.bloodGroup]
    ]);
}

/* =========================================
   OPEN STAFF MODAL
========================================= */

function openStaffModal() {
    document.getElementById('staffPhoto').value = '';
    document.getElementById('staffPhotoData').value = '';
    document.getElementById('staffPhotoPreview').src = '';
    document.getElementById('staffPhotoPreview').hidden = true;


    document.getElementById(
        "staffModal"
    ).classList.add("show");


    document.getElementById(
        "staffModalTitle"
    ).textContent =
        "Add Staff";


    document.getElementById(
        "staffForm"
    ).reset();


    document.getElementById(
        "staffId"
    ).value = "";

}


/* =========================================
   CLOSE STAFF MODAL
========================================= */

function closeStaffModal() {

    document.getElementById(
        "staffModal"
    ).classList.remove("show");

}


/* =========================================
   SAVE STAFF
========================================= */

document.getElementById(
    "staffForm"
).addEventListener("submit", async function (event) {

    event.preventDefault();

    const file = document.getElementById("staffPhoto").files[0];

    try {
        if (file) {
            document.getElementById("staffPhotoData").value =
                await readImageFile(file);
        }
    } catch (error) {
        alert(error.message);
        return;
    }


    const id =
        document.getElementById(
            "staffId"
        ).value;


    const username =
        document.getElementById(
            "staffUsername"
        ).value.trim();


    /* Prevent duplicate username */

    const duplicate =
        staff.some(member =>

            member.username === username &&
            String(member.id) !== String(id)

        );


    if (duplicate) {

        alert(
            "This username is already being used."
        );

        return;
    }


    const staffData = {

        id: id
            ? Number(id)
            : Date.now(),

        photo:
            document.getElementById(
                "staffPhotoData"
            ).value,

        name:
            document.getElementById(
                "staffName"
            ).value,

        age:
            document.getElementById(
                "staffAge"
            ).value,

        gender:
            document.getElementById(
                "staffGender"
            ).value,

        department:
            document.getElementById(
                "staffDepartment"
            ).value,

        address:
            document.getElementById(
                "staffAddress"
            ).value,

        bloodGroup:
            document.getElementById(
                "staffBlood"
            ).value,

        phone:
            document.getElementById(
                "staffPhone"
            ).value,

        username:
            username,

        password:
            document.getElementById(
                "staffPassword"
            ).value

    };


    if (id) {

        const index =
            staff.findIndex(
                member =>
                    member.id === Number(id)
            );

        if (index !== -1) {

            staff[index] =
                staffData;

        }

    } else {

        staff.push(staffData);

    }


    saveData();

    closeStaffModal();

    renderStaff();

    updateOverview();

});


/* =========================================
   EDIT STAFF
========================================= */

function editStaff(id) {

    const member =
        staff.find(
            member =>
                member.id === id
        );

    if (!member) return;


    document.getElementById(
        "staffModal"
    ).classList.add("show");


    document.getElementById(
        "staffModalTitle"
    ).textContent =
        "Edit Staff";


    document.getElementById(
        "staffId"
    ).value = member.id;


    document.getElementById(
        "staffPhoto"
    ).value =
        member.photo || "";


    document.getElementById(
        "staffName"
    ).value =
        member.name;


    document.getElementById(
        "staffAge"
    ).value =
        member.age;


    document.getElementById(
        "staffGender"
    ).value =
        member.gender;


    document.getElementById(
        "staffDepartment"
    ).value =
        member.department;


    document.getElementById(
        "staffBlood"
    ).value =
        member.bloodGroup || "";


    document.getElementById(
        "staffPhone"
    ).value =
        member.phone || "";


    document.getElementById(
        "staffUsername"
    ).value =
        member.username;


    document.getElementById(
        "staffPassword"
    ).value =
        member.password;


    document.getElementById(
        "staffAddress"
    ).value =
        member.address || "";

}


/* =========================================
   DELETE STAFF
========================================= */

function deleteStaff(id) {

    const member =
        staff.find(
            member =>
                member.id === id
        );

    if (!member) return;


    const confirmed =
        confirm(
            `Delete ${member.name}?`
        );


    if (!confirmed) return;


    staff =
        staff.filter(
            member =>
                member.id !== id
        );


    saveData();

    renderStaff();

    updateOverview();
}


/* =========================================
   LOGOUT
========================================= */

document.getElementById(
    "logoutBtn"
).addEventListener("click", function () {

    localStorage.removeItem(
        "studycoreRole"
    );

    localStorage.removeItem(
        "studycoreUsername"
    );

    localStorage.removeItem(
        "studycoreStaffId"
    );

    localStorage.removeItem(
        "studycoreDepartment"
    );


    window.location.href =
        "login.html";
});


/* =========================================
   INITIALIZE
========================================= */

async function initializeDashboard() {
    try {
        const response = await fetch("/api/data");
        if (!response.ok) throw new Error("Could not load database data");
        const data = await response.json();
        students = data.students || [];
        staff = data.staff || [];
        renderStudents();
        renderStaff();
        updateOverview();
    } catch (error) {
        console.error(error);
        alert("Unable to connect to StudyCore database. Open the site at http://127.0.0.1:8000/");
    }
}
initializeDashboard();