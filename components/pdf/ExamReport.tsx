import { Document, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import type { ExamReportData } from "@/lib/pdf";

const styles = StyleSheet.create({
  page: {
    padding: 32,
    backgroundColor: "#FFFFFF",
    color: "#111118",
    fontSize: 10,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
    paddingBottom: 12,
    marginBottom: 16,
  },
  title: { fontSize: 18, fontWeight: 700 },
  section: {
    borderWidth: 1,
    borderColor: "#E5E7EB",
    padding: 12,
    marginBottom: 12,
  },
  score: { fontSize: 22, fontWeight: 700, color: "#E8353A" },
  row: { flexDirection: "row", justifyContent: "space-between", marginBottom: 5 },
  footer: { marginTop: 16, paddingTop: 12, borderTopWidth: 1, borderTopColor: "#E5E7EB", textAlign: "center" },
});

export function ExamReport({ session }: { session: ExamReportData }) {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>Do Originals</Text>
            <Text>Dombivli, Maharashtra</Text>
          </View>
          <View>
            <Text style={styles.title}>EXAM RESULT REPORT</Text>
            <Text>{session.date}</Text>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.row}>
            <Text>Student: {session.studentName}</Text>
            <Text>Batch: {session.batch}</Text>
          </View>
          <View style={styles.row}>
            <Text>Exam: {session.examTitle}</Text>
            <Text>Time Taken: {session.timeTaken}</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.score}>
            SCORE: {session.score}/{session.total} ({Math.round(session.percentage)}%)
          </Text>
          <Text>GRADE: {session.grade}</Text>
        </View>

        <View style={styles.section}>
          <Text>VIOLATIONS: {session.violations.length}</Text>
          {session.violations.map((violation) => (
            <Text key={violation.id}>• {violation.violationType} at {violation.occurredAt ?? "unknown"}</Text>
          ))}
        </View>

        <View style={styles.section}>
          <Text>ANSWER REVIEW</Text>
          {session.answers.slice(0, 70).map((answer) => (
            <Text key={answer.questionNumber}>
              Q{answer.questionNumber} {answer.isCorrect ? "✓" : answer.selectedOption ? "✕" : "-"} Student: {answer.selectedOption ?? "-"} Correct: {answer.correctOption}
            </Text>
          ))}
        </View>

        <Text style={styles.footer}>
          Skill शिका. Career बनवा. Business वाढवा. | dooriginals08@gmail.com | +91 9867904334
        </Text>
      </Page>
    </Document>
  );
}
