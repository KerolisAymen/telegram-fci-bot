const fs = require("fs");
const pdf = require("pdf-parse");

const filePath = "G://fci//docs//اكونتات اولى لائحة جديده.pdf";

async function extractData() {
  const dataBuffer = fs.readFileSync(filePath);
  const data = await pdf(dataBuffer);
  const text = data.text;

  // Split into blocks by "لینك النظام"
  const blocks = text
    .split("لینك النظامhttp://credit.minia.edu.eg")
    .map(b => b.trim())
    .filter(Boolean);

  const students = blocks.map(block => {
    const student = {};

    // Regex patterns (no spaces after labels)
    const nameMatch = block.match(/اسم الطالب([^\n]+)/);
    const idMatch = block.match(/رقم الطالب(\d+)/);
    const nationalIdMatch = block.match(/الرقم القومي(\d+)/);
    const programMatch = block.match(/البرنامج([^\n]+)/);
    const usernameMatch = block.match(/اسم المستخدم(\d+)/);
    const passwordMatch = block.match(/كلمة المرور([^\n]+)/);

    student.name = nameMatch ? nameMatch[1].trim() : null;
    student.studentId = idMatch ? idMatch[1] : null;
    student.nationalId = nationalIdMatch ? nationalIdMatch[1] : null;
    student.program = programMatch ? programMatch[1].trim() : null;
    student.username = usernameMatch ? usernameMatch[1] : null;
    student.password = passwordMatch ? passwordMatch[1].trim() : null;

    return student;
  });

  // Save JSON
  fs.writeFileSync("students.json", JSON.stringify(students, null, 2), "utf-8");
  console.log("✅ Extracted", students.length, "records to students.json");
}

extractData().catch(console.error);
