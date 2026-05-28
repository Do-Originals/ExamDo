export function generatePassword(studentName: string): string {
  const firstName = studentName.trim().split(/\s+/)[0] ?? "Student";
  const safeFirstName = firstName.replace(/[^a-zA-Z0-9]/g, "") || "Student";
  const num = Math.floor(1000 + Math.random() * 9000);
  return `DO${safeFirstName}@${num}`;
}

export function formatCredentials(input: {
  name: string;
  email: string;
  password: string;
  loginUrl?: string;
}) {
  const login = input.loginUrl ?? process.env.NEXT_PUBLIC_APP_URL ?? "https://exam.dooriginals.com";

  return [
    "ExamDO Login Credentials",
    "-------------------------",
    `Name: ${input.name}`,
    `Email: ${input.email}`,
    `Password: ${input.password}`,
    `Login: ${login}`,
    "-------------------------",
    "Do Originals | Dombivli",
  ].join("\n");
}
