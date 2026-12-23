/* =========================================
   STUDYCORE STAFF DASHBOARD
========================================= */


/* =========================================
   AUTH CHECK
========================================= */

const role =
    localStorage.getItem(
        "studycoreRole"
    );

const staffId =
    Number(
        localStorage.getItem(
            "studycoreStaffId"
        )
    );

const department =
    localStorage.getItem(
        "studycoreDepartment"
    );


if (
    role !== "staff" ||
    !staffId ||
    !department
) {

    window.location.href =
        "login.html";
}


/* =========================================
   GET DATA
========================================= */

let students = [];


let staff = [];


/* =========================================
   SAVE
========================================= */

async function saveStudents() {
    try {
        const response = await fetch("/api/students", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(students)
        });
        if (!response.ok) throw new Error("Database save failed");
    } catch (error) {
        console.error(error);
        alert("Could not save student changes to the database. Open StudyCore through FastAPI.");
    }
}


async function startStaffDashboard() {
    try {
        const [studentResponse, staffResponse] = await Promise.all([
            fetch("/api/students"), fetch("/api/staff")
        ]);
        if (!studentResponse.ok || !staffResponse.ok) throw new Error("Database unavailable");
        students = await studentResponse.json();
        staff = await staffResponse.json();
    } catch (error) {
        console.error(error);
        alert("Unable to connect to the StudyCore database. Open http://127.0.0.1:8000/");
        window.location.href = "login.html";
        return;
    }

    const currentStaff = staff.find(member => Number(member.id) === staffId);
    if (!currentStaff || currentStaff.department !== department) {
        localStorage.clear();
        window.location.href = "login.html";
        return;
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


/* =========================================
   STAFF INFORMATION
========================================= */

document.getElementById(
    "staffNameHeader"
).textContent =
    currentStaff.name;


document.getElementById(
    "staffDepartmentHeader"
).textContent =
    currentStaff.department;


document.getElementById(
    "departmentText"
).textContent =
    currentStaff.department;


document.getElementById(
    "departmentShort"
).textContent =
    currentStaff.department;


document.getElementById(
    "departmentDisplay"
).textContent =
    currentStaff.department;


document.getElementById(
    "studentDepartmentLabel"
).textContent =
    currentStaff.department +
    " Department Students";


/* PROFILE */

const profilePhoto = document.getElementById("profilePhoto");
if (profilePhoto) {
    profilePhoto.src = currentStaff.photo || "../IMAGES/logo.png";
    profilePhoto.onerror = function () {
        this.onerror = null;
        this.src = "../IMAGES/logo.png";
    };
}

document.getElementById(
    "profileName"
).textContent =
    currentStaff.name;


document.getElementById(
    "profileDepartment"
).textContent =
    currentStaff.department;


document.getElementById(
    "profileUsername"
).textContent =
    currentStaff.username;


document.getElementById(
    "profileDepartment2"
).textContent =
    currentStaff.department;


document.getElementById(
    "profilePhone"
).textContent =
    currentStaff.phone || "-";


document.getElementById(
    "profileGender"
).textContent =
    currentStaff.gender || "-";

const profileAddress = document.getElementById("profileAddress");
if (profileAddress) profileAddress.textContent = currentStaff.address || "-";


/* =========================================
   NAVIGATION
========================================= */

const navItems =
    document.querySelectorAll(".nav-item");

const sections =
    document.querySelectorAll(
        ".dashboard-section"
    );

const pageTitle =
    document.getElementById(
        "pageTitle"
    );


navItems.forEach(item => {

    item.addEventListener(
        "click",
        function () {

            showSection(
                this.dataset.section
            );

        }
    );

});


function showSection(sectionName) {

    sections.forEach(section => {

        section.classList.remove(
            "active"
        );

    });


    navItems.forEach(item => {

        item.classList.remove(
            "active"
        );

    });


    const section =
        document.getElementById(
            sectionName
        );

    if (section) {

        section.classList.add(
            "active"
        );

    }


    const nav =
        document.querySelector(
            `[data-section="${sectionName}"]`
        );


    if (nav) {

        nav.classList.add(
            "active"
        );

    }


    const titles = {

        overview:
            "Staff Dashboard",

        students:
            "Department Students",

        profile:
            "My Profile"

    };


    pageTitle.textContent =
        titles[sectionName];
}


/* =========================================
   DEPARTMENT STUDENTS
========================================= */

function getDepartmentStudents() {

    return students.filter(
        student =>
            student.department ===
            currentStaff.department
    );

}


/* =========================================
   OVERVIEW
========================================= */

function updateOverview() {

    const departmentStudents =
        getDepartmentStudents();


    document.getElementById(
        "totalStudents"
    ).textContent =
        departmentStudents.length;

}


/* =========================================
   RENDER STUDENTS
========================================= */

function renderStudents(
    search = ""
) {

    const tbody =
        document.getElementById(
            "studentTableBody"
        );


    const departmentStudents =
        getDepartmentStudents();


    const filtered =
        departmentStudents.filter(
            student =>

                student.name
                    .toLowerCase()
                    .includes(
                        search.toLowerCase()
                    )
        );


    if (filtered.length === 0) {

        tbody.innerHTML = `
            <tr>

                <td
                    colspan="8"
                    style="text-align:center;">

                    No students found
                    in ${currentStaff.department}.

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


            <td>
                ${student.age}
            </td>


            <td>
                ${student.gender}
            </td>


            <td>
                ${student.fatherName || "-"}
            </td>


            <td>
                ${student.phone || "-"}
            </td>


            <td>
                ${student.bloodGroup || "-"}
            </td>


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

            </td>

        </tr>

    `).join("");

}


/* =========================================
   SEARCH
========================================= */

document.getElementById(
    "studentSearch"
).addEventListener(
    "input",
    function () {

        renderStudents(
            this.value
        );

    }
);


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
    const student = students.find(student => Number(student.id) === Number(id));
    if (!student || student.department !== currentStaff.department) {
        alert("You cannot access this student.");
        return;
    }
    showDetailsModal("Student Details", student.photo, [
        ["Name", student.name], ["Age", student.age], ["Gender", student.gender],
        ["Father Name", student.fatherName], ["Mother Name", student.motherName],
        ["Phone", student.phone], ["Blood Group", student.bloodGroup],
        ["Date of Birth", student.dob], ["Address", student.address]
    ]);
}


/* =========================================
   EDIT STUDENT
========================================= */

function editStudent(id) {

    const student =
        students.find(
            student =>
                Number(student.id) === Number(id)
        );


    if (!student) return;


    /*
       Department protection
    */

    if (
        student.department !==
        currentStaff.department
    ) {

        alert(
            "You can only edit students from your department."
        );

        return;
    }


    document.getElementById(
        "studentModal"
    ).classList.add("show");


    document.getElementById(
        "studentId"
    ).value =
        student.id;


    document.getElementById("studentPhoto").value = "";
    document.getElementById("studentPhotoData").value = student.photo || "";

    const studentPreview = document.getElementById("studentPhotoPreview");
    studentPreview.src = student.photo || "";
    studentPreview.hidden = !student.photo;


    document.getElementById(
        "studentName"
    ).value =
        student.name;


    document.getElementById(
        "studentAge"
    ).value =
        student.age;


    document.getElementById(
        "studentGender"
    ).value =
        student.gender;


    document.getElementById(
        "studentDob"
    ).value =
        student.dob || "";


    document.getElementById(
        "studentFather"
    ).value =
        student.fatherName || "";


    document.getElementById(
        "studentMother"
    ).value =
        student.motherName || "";


    document.getElementById(
        "studentPhone"
    ).value =
        student.phone || "";


    document.getElementById(
        "studentBlood"
    ).value =
        student.bloodGroup || "";


    document.getElementById(
        "studentAddress"
    ).value =
        student.address || "";

}


/* =========================================
   CLOSE MODAL
========================================= */

function closeStudentModal() {

    document.getElementById(
        "studentModal"
    ).classList.remove(
        "show"
    );

}


/* =========================================
   UPDATE STUDENT
========================================= */

document.getElementById(
    "studentForm"
).addEventListener(
    "submit",
    async function (event) {

        event.preventDefault();

        const file = document.getElementById("studentPhoto").files[0];

        try {
            if (file) {
                document.getElementById("studentPhotoData").value =
                    await readImageFile(file);
            }
        } catch (error) {
            alert(error.message);
            return;
        }


        const id =
            Number(
                document.getElementById(
                    "studentId"
                ).value
            );


        const index =
            students.findIndex(
                student =>
                    Number(student.id) === Number(id)
            );


        if (index === -1) {

            alert(
                "Student not found."
            );

            return;
        }


        /*
           IMPORTANT:
           Check department again
           before updating.
        */

        if (
            students[index].department !==
            currentStaff.department
        ) {

            alert(
                "You cannot edit this student."
            );

            return;
        }


        /*
           Staff can edit details,
           but department cannot be changed.
        */

        students[index] = {

            ...students[index],

            photo:
                document.getElementById(
                    "studentPhotoData"
                ).value,

            name:
                document.getElementById(
                    "studentName"
                ).value,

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

            address:
                document.getElementById(
                    "studentAddress"
                ).value

        };


        await saveStudents();

        closeStudentModal();

        renderStudents();

        updateOverview();


        alert(
            "Student details updated successfully."
        );

    }
);


/* =========================================
   LOGOUT
========================================= */

document.getElementById(
    "logoutBtn"
).addEventListener(
    "click",
    function () {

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

    }
);


/* =========================================
   INITIALIZE
========================================= */

renderStudents();
updateOverview();

// The existing HTML uses inline onclick handlers, which require global functions.
Object.assign(window, {
    showSection, viewStudent, editStudent, closeStudentModal, closeDetailsModal
});
}
startStaffDashboard();
