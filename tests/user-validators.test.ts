import { describe, expect, it } from "vitest";
import { createUserSchema, updateUserSchema } from "@/lib/validators/user";

const validCreate = {
  name: "Ustadz Ahmad",
  email: "Ahmad@LMS.test",
  password: "password123",
  role: "GURU",
};

describe("createUserSchema", () => {
  it("menerima input valid", () => {
    expect(createUserSchema.safeParse(validCreate).success).toBe(true);
  });

  it("menormalkan email menjadi huruf kecil", () => {
    const result = createUserSchema.safeParse(validCreate);
    expect(result.success).toBe(true);
    if (result.success) expect(result.data.email).toBe("ahmad@lms.test");
  });

  it("menolak password kurang dari 8 karakter", () => {
    expect(
      createUserSchema.safeParse({ ...validCreate, password: "1234567" })
        .success,
    ).toBe(false);
  });

  it("menolak email tidak valid", () => {
    expect(
      createUserSchema.safeParse({ ...validCreate, email: "bukan-email" })
        .success,
    ).toBe(false);
  });

  it("menolak role di luar enum", () => {
    expect(
      createUserSchema.safeParse({ ...validCreate, role: "SUPERADMIN" }).success,
    ).toBe(false);
  });

  it("menolak nama terlalu pendek", () => {
    expect(
      createUserSchema.safeParse({ ...validCreate, name: "A" }).success,
    ).toBe(false);
  });
});

const validUpdate = {
  id: "user-1",
  name: "Santri Abdullah",
  email: "siswa@lms.test",
  role: "SISWA",
  password: "",
};

describe("updateUserSchema", () => {
  it("menerima password kosong (tidak diubah)", () => {
    expect(updateUserSchema.safeParse(validUpdate).success).toBe(true);
  });

  it("menerima password baru yang valid", () => {
    expect(
      updateUserSchema.safeParse({ ...validUpdate, password: "rahasia123" })
        .success,
    ).toBe(true);
  });

  it("menolak password baru yang terlalu pendek", () => {
    expect(
      updateUserSchema.safeParse({ ...validUpdate, password: "pendek" }).success,
    ).toBe(false);
  });

  it("mewajibkan id", () => {
    expect(
      updateUserSchema.safeParse({ ...validUpdate, id: "" }).success,
    ).toBe(false);
  });
});
