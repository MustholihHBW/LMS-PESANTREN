import { describe, expect, it } from "vitest";
import { classSchema, enrollSchema } from "@/lib/validators/class";
import { gradeSchema } from "@/lib/validators/grade";
import { materialSchema } from "@/lib/validators/material";
import { assignmentSchema, submissionSchema } from "@/lib/validators/assignment";

describe("classSchema", () => {
  const valid = { name: "Matematika 7A", teacherId: "teacher-1" };

  it("menerima kelas valid", () => {
    expect(classSchema.safeParse(valid).success).toBe(true);
  });

  it("menolak nama terlalu pendek", () => {
    expect(classSchema.safeParse({ ...valid, name: "A" }).success).toBe(false);
  });

  it("mewajibkan guru pengampu", () => {
    expect(classSchema.safeParse({ name: "Kelas", teacherId: "" }).success).toBe(
      false,
    );
  });
});

describe("enrollSchema", () => {
  it("menolak studentId kosong", () => {
    expect(
      enrollSchema.safeParse({ classId: "c1", studentId: "" }).success,
    ).toBe(false);
  });
});

describe("materialSchema", () => {
  const valid = { classId: "c1", title: "Pengantar Aljabar", linkUrl: "" };

  it("menerima materi dengan tautan kosong", () => {
    expect(materialSchema.safeParse(valid).success).toBe(true);
  });

  it("menerima tautan valid", () => {
    expect(
      materialSchema.safeParse({ ...valid, linkUrl: "https://contoh.com/a.pdf" })
        .success,
    ).toBe(true);
  });

  it("menolak tautan tidak valid", () => {
    expect(
      materialSchema.safeParse({ ...valid, linkUrl: "bukan-url" }).success,
    ).toBe(false);
  });
});

describe("assignmentSchema", () => {
  const valid = {
    classId: "c1",
    title: "Latihan 1",
    dueDate: "2026-12-31T23:59",
    linkUrl: "",
  };

  it("menerima tugas valid", () => {
    expect(assignmentSchema.safeParse(valid).success).toBe(true);
  });

  it("menolak dueDate tidak valid", () => {
    expect(
      assignmentSchema.safeParse({ ...valid, dueDate: "kemarin" }).success,
    ).toBe(false);
  });
});

describe("submissionSchema", () => {
  it("menerima jawaban teks", () => {
    expect(
      submissionSchema.safeParse({
        assignmentId: "a1",
        content: "Jawaban saya",
      }).success,
    ).toBe(true);
  });

  it("menerima submission kosong (dicek terpisah di action)", () => {
    expect(
      submissionSchema.safeParse({ assignmentId: "a1" }).success,
    ).toBe(true);
  });
});

describe("gradeSchema", () => {
  it("mengubah string menjadi angka", () => {
    const result = gradeSchema.safeParse({ submissionId: "s1", score: "85" });
    expect(result.success).toBe(true);
    if (result.success) expect(result.data.score).toBe(85);
  });

  it("menolak nilai di bawah 0", () => {
    expect(
      gradeSchema.safeParse({ submissionId: "s1", score: -1 }).success,
    ).toBe(false);
  });

  it("menolak nilai di atas 100", () => {
    expect(
      gradeSchema.safeParse({ submissionId: "s1", score: 101 }).success,
    ).toBe(false);
  });

  it("menolak nilai bukan angka", () => {
    expect(
      gradeSchema.safeParse({ submissionId: "s1", score: "sembilan" }).success,
    ).toBe(false);
  });
});
