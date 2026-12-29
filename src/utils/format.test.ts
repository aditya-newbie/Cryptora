import { beforeEach, describe, expect, it } from "vitest";
import { formatMatricSufix, formatNumber, formatSignedNumber } from "./format";



describe("it formats the number", () => {
  let number: number | undefined;
  beforeEach(() => {
    number = 5_168_379_800;
  })

  it("it formats the number(standerd)", () => {
  
    const formatedNumber = formatNumber(number)
  
    expect(formatedNumber).toBe("5,16,83,79,800")
  })

  it("it formats the number and asign a sign", () => {
    const formatedSignedNumber = formatSignedNumber(number)

    expect(formatedSignedNumber).toBe("+5,16,83,79,800")
  })

  it("it formats the number into matric signs", () => {
    const formatedMatricNumber = formatMatricSufix(number);

    expect(formatedMatricNumber).toBe("5.17B")
  })
})
