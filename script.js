
const STORAGE_KEY = "studentManagementData";

class Student {
    constructor(id, name, grades, attendance) {
        this.id = Number(id);
        this.name = String(name);
        this.grades = grades.map(Number);
        this.attendance = Number(attendance);
    }

    calculateTotal() {
        return this.grades.reduce((sum, grade) => sum + grade, 0);
    }

    calculateAverage() {
        return this.grades.length
            ? this.calculateTotal() / this.grades.length
            : 0;
    }

    calculatePercentage() {
        const maximumTotal = this.grades.length * 100;

        return maximumTotal
            ? (this.calculateTotal() / maximumTotal) * 100
            : 0;
    }

    getGrade(average = this.calculateAverage()) {
        if (average >= 90) return "A";
        else if (average >= 80) return "B";
        else if (average >= 70) return "C";
        else if (average >= 60) return "D";
        else if (average >= 50) return "E";
        return "F";
    }

    getFinalResult(average = this.calculateAverage()) {
        return average >= 50 && this.attendance >= 75
            ? "ناجح"
            : "يحتاج مراجعة";
    }
}

// Default students
const defaultStudents = [
    new Student(101, "Ahmed Mohamed", [90, 85, 95], 95),
    new Student(102, "Mohamed Ali", [45, 48, 42], 80),
    new Student(103, "Ali Hassan", [70, 75, 80], 90),
    new Student(104, "Omar Khaled", [40, 45, 48], 70)
];

let studentsList = loadStudents();
let currentFilter = "all";

const $ = id => document.getElementById(id);

const formatNumber = number =>
    Number(number).toFixed(2).replace(/\.00$/, "");

const escapeHTML = value =>
    String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);

// Load saved students
function loadStudents() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);

        if (!saved) return defaultStudents;

        const parsed = JSON.parse(saved);

        if (!Array.isArray(parsed)) return defaultStudents;

        return parsed.map(item =>
            new Student(
                item.id,
                item.name,
                item.grades,
                item.attendance
            )
        );

    } catch (error) {
        console.warn("Error loading saved students:", error);
        return defaultStudents;
    }
}

// Save students
function saveStudents() {
    try {
        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(studentsList)
        );
    } catch (error) {
        console.error("Could not save data:", error);
    }
}

// Automatic student ID
function getNextStudentId() {
    return studentsList.length
        ? Math.max(...studentsList.map(student => student.id)) + 1
        : 101;
}

// Students with average from 40 to less than 50
function getStrugglingStudents() {
    return studentsList.filter(student => {
        const average = student.calculateAverage();

        return average >= 40 && average < 50;
    });
}

// Calculate average of struggling students
function calculateStrugglingAverage() {
    const strugglingStudents = getStrugglingStudents();

    if (!strugglingStudents.length) return 0;

    const total = strugglingStudents.reduce(
        (sum, student) => sum + student.calculateAverage(),
        0
    );

    return total / strugglingStudents.length;
}

// Mercy students
function getMercyStudents() {
    return getStrugglingStudents().map(student => {

        const oldAverage = student.calculateAverage();

        const newAverage = Math.min(oldAverage + 5, 100);

        return {
            id: student.id,
            name: student.name,
            total: student.calculateTotal(),

            oldAverage,
            oldPercentage: student.calculatePercentage(),

            newAverage,
            newPercentage: newAverage,

            grade: student.getGrade(newAverage),

            result:
                newAverage >= 50 && student.attendance >= 75
                    ? "ناجح بعد الرأفة"
                    : "يحتاج مراجعة"
        };
    });
}

// Calculate mercy average
function calculateMercyAverage() {
    const mercyStudents = getMercyStudents();

    if (!mercyStudents.length) return 0;

    const total = mercyStudents.reduce(
        (sum, student) => sum + student.newAverage,
        0
    );

    return total / mercyStudents.length;
}

// Statistics
function displayStatistics() {

    const passed = studentsList.filter(
        student => student.getFinalResult() === "ناجح"
    ).length;

    $("totalStudents").textContent = studentsList.length;

    $("passedStudents").textContent = passed;

    $("failedStudents").textContent =
        studentsList.length - passed;

    $("mercyStudentsCount").textContent =
        getMercyStudents().length;

    $("strugglingAverage").textContent =
        `${formatNumber(calculateStrugglingAverage())}%`;
}

// Display students
function displayStudents() {

    const filtered =
        currentFilter === "struggling"
            ? getStrugglingStudents()
            : studentsList;

    $("studentsContainer").innerHTML =
        filtered.map(student => {

            const average = student.calculateAverage();

            const percentage = student.calculatePercentage();

            const result = student.getFinalResult(average);

            const passed = result === "ناجح";

            const grade = student.getGrade(average);

            return `
                <article class="student-card">

                    <div class="student-top">

                        <div class="student-info">

                            <div class="avatar">
                                ${escapeHTML(student.name.trim().charAt(0) || "؟")}
                            </div>

                            <div>
                                <h3>${escapeHTML(student.name)}</h3>
                                <p>رقم الجلوس: ${student.id}</p>
                            </div>

                        </div>

                        <span class="result-badge ${passed ? "passed" : "failed"}">
                            ${result}
                        </span>

                    </div>

                    <div class="student-details">

                        <div class="detail-item">
                            <span>المجموع / 300</span>
                            <h3>${formatNumber(student.calculateTotal())}</h3>
                        </div>

                        <div class="detail-item">
                            <span>المتوسط</span>
                            <h3>${formatNumber(average)}</h3>
                        </div>

                        <div class="detail-item">
                            <span>النسبة</span>
                            <h3 class="percentage-value">
                                ${formatNumber(percentage)}%
                            </h3>
                        </div>

                        <div class="detail-item">
                            <span>التقدير</span>
                            <h3>${grade}</h3>
                        </div>

                        <div class="detail-item">
                            <span>الحضور</span>
                            <h3>${formatNumber(student.attendance)}%</h3>
                        </div>

                    </div>

                    <div class="percentage-track">
                        <div
                            class="percentage-fill"
                            style="width:${Math.min(100, Math.max(0, percentage))}%">
                        </div>
                    </div>

                </article>
            `;

        }).join("");

    $("emptyStudents").hidden = filtered.length !== 0;
}

// Mercy table
function displayMercyStudents() {

    const mercyStudents = getMercyStudents();

    $("mercyTableBody").innerHTML =
        mercyStudents.map(student => `
            <tr>

                <td>${student.id}</td>

                <td>${escapeHTML(student.name)}</td>

                <td>${formatNumber(student.total)} / 300</td>

                <td>${formatNumber(student.oldAverage)}</td>

                <td>${formatNumber(student.oldPercentage)}%</td>

                <td>${formatNumber(student.newPercentage)}%</td>

                <td class="table-result">${student.result}</td>

            </tr>
        `).join("");

    $("emptyMercy").hidden = mercyStudents.length !== 0;

    $("mercyAverage").textContent =
        `${formatNumber(calculateMercyAverage())}%`;
}

// Update the whole website
function updateWebsite() {
    displayStatistics();
    displayStudents();
    displayMercyStudents();
    printConsoleReport();
}

// Console report
function printConsoleReport() {

    console.clear();

    console.log(
        "%c EduSystem - Student Results Report ",
        "background:#292b59;color:white;padding:8px;font-weight:bold"
    );

    studentsList.forEach(student => {

        console.group(
            `Student: ${student.name} | ID: ${student.id}`
        );

        console.log("Grades:", student.grades);

        console.log(
            "Total:",
            formatNumber(student.calculateTotal()),
            "/ 300"
        );

        console.log(
            "Average:",
            formatNumber(student.calculateAverage())
        );

        console.log(
            "Percentage:",
            `${formatNumber(student.calculatePercentage())}%`
        );

        console.log(
            "Attendance:",
            `${formatNumber(student.attendance)}%`
        );

        console.log("Grade:", student.getGrade());

        console.log("Result:", student.getFinalResult());

        console.groupEnd();
    });

    console.log(
        "Struggling students:",
        getStrugglingStudents()
    );

    console.log(
        "Struggling average:",
        `${formatNumber(calculateStrugglingAverage())}%`
    );

    console.log(
        "Mercy average:",
        `${formatNumber(calculateMercyAverage())}%`
    );
}

// Show form message
function showMessage(message, type) {
    const element = $("formMessage");

    element.textContent = message;
    element.className = `form-message ${type}`;
}

// Add new student
$("studentForm").addEventListener("submit", event => {

    event.preventDefault();

    const name = $("studentName").value.trim();

    const grades = [
        Number($("grade1").value),
        Number($("grade2").value),
        Number($("grade3").value)
    ];

    const attendance = Number($("attendance").value);

    if (!name) {
        showMessage("من فضلك اكتب اسم الطالب.", "error");
        return;
    }

    if (
        [...grades, attendance].some(
            value =>
                !Number.isFinite(value) ||
                value < 0 ||
                value > 100
        )
    ) {
        showMessage(
            "كل الدرجات والحضور لازم تكون من 0 إلى 100.",
            "error"
        );
        return;
    }

    const student = new Student(
        getNextStudentId(),
        name,
        grades,
        attendance
    );

    studentsList.push(student);

    saveStudents();

    updateWebsite();

    $("studentForm").reset();

    showMessage(
        `تم تسجيل ${name} بنجاح. رقم الجلوس: ${student.id}`,
        "success"
    );
});

// Filter buttons
document.querySelectorAll(".filter-btn").forEach(button => {

    button.addEventListener("click", () => {

        document.querySelectorAll(".filter-btn")
            .forEach(item => item.classList.remove("active"));

        button.classList.add("active");

        currentFilter = button.dataset.filter;

        displayStudents();
    });

});

// Export CSV
$("exportBtn").addEventListener("click", () => {

    const headers = [
        "رقم الجلوس",
        "اسم الطالب",
        "المادة الأولى",
        "المادة الثانية",
        "المادة الثالثة",
        "المجموع",
        "المتوسط",
        "النسبة المئوية",
        "الحضور",
        "التقدير",
        "النتيجة"
    ];

    const rows = studentsList.map(student => [

        student.id,
        student.name,

        ...student.grades,

        formatNumber(student.calculateTotal()),

        formatNumber(student.calculateAverage()),

        `${formatNumber(student.calculatePercentage())}%`,

        `${formatNumber(student.attendance)}%`,

        student.getGrade(),

        student.getFinalResult()

    ]);

    const csv = "\uFEFF" + [headers, ...rows]
        .map(row =>
            row.map(value =>
                `"${String(value).replace(/"/g, '""')}"`
            ).join(",")
        )
        .join("\r\n");

    const blob = new Blob(
        [csv],
        { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = "EduSystem-Students.csv";

    document.body.appendChild(link);

    link.click();

    link.remove();

    URL.revokeObjectURL(url);

});

// Start website
updateWebsite();
