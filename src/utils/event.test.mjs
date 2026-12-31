// Run: node --test src/utils/event.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { sign } from "./sign.ts";
import { fromInput, monthGrid, startsIn, parseEvent, phase, toInput } from "./event.ts";

const form = (over = {}) => {
  const f = new FormData();
  Object.entries({ title: "Pitch night", description: "Come along", contact1Name: "Asha", contact1Phone: "+91 98765 43210", link: "https://example.com/r", start: "2027-01-05T10:00", end: "2027-01-05T17:00", ...over }).forEach(([k, v]) => f.set(k, v));
  return f;
};

test("second contact is optional but must be complete", () => {
  assert.equal(parseEvent(form()).data.contacts.length, 1);
  assert.equal(parseEvent(form({ contact2Name: "Ravi", contact2Phone: "9876543210" })).data.contacts.length, 2);
  assert.ok(parseEvent(form({ contact2Name: "Ravi" })).error);
  assert.ok(parseEvent(form({ contact1Phone: "", contact2Name: "Ravi", contact2Phone: "9876543210" })).error);
});

test("only web links", () => {
  for (const link of ["javascript:alert(1)", "example.com", ""]) assert.ok(parseEvent(form({ link })).error, link);
});

test("dates are India time, and the end comes after the start", () => {
  assert.equal(fromInput("2027-01-05T10:00").toISOString(), "2027-01-05T04:30:00.000Z");
  assert.equal(toInput(fromInput("2027-01-05T00:15")), "2027-01-05T00:15");
  for (const over of [{ start: "" }, { end: "soon" }, { end: "2027-01-05T10:00" }]) assert.ok(parseEvent(form(over)).error);
});

test("an event ends at its end time", () => {
  const event = { start: new Date(1000), end: new Date(2000) };
  assert.deepEqual([500, 1500, 2000].map((t) => phase(event, new Date(t))), ["upcoming", "live", "ended"]);
  assert.equal(phase({}), "upcoming");
});

// the worked example from Cloudinary's signing guide
test("Cloudinary signature", () => {
  assert.equal(sign({ timestamp: 1315060510, public_id: "sample_image", eager: "w_400,h_300,c_pad|w_260,h_200,c_crop" }, "abcd"), "bfd09f95f331f558cbd1320e67aa8d488770583e");
});

test("month grid", () => {
  const february = monthGrid("2028-02"); // a leap year, starting on a Tuesday
  assert.deepEqual([february.length, february[1], february[2], february.at(-1)], [31, "", "2028-02-01", "2028-02-29"]);
});

test("days until an event, by India's calendar", () => {
  const now = fromInput("2027-01-05T23:30");
  assert.deepEqual(["2027-01-05T23:45", "2027-01-06T00:15", "2027-01-12T09:00"].map((v) => startsIn(fromInput(v), now)), ["Today", "Tomorrow", "In 7 days"]);
});
