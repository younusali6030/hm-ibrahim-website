import assert from "node:assert/strict";
import { test } from "node:test";
import { flowReview } from "../lib/reviewText.ts";

test("a review typed one item to a line runs on, with its words unchanged", () => {
  const text = "Concertina wire\nBarbed wire\nAngel\nVery best rate.\n\nBird spikes also good rate";
  assert.equal(flowReview(text), "Concertina wire, Barbed wire, Angel, Very best rate. Bird spikes also good rate");
  const words = (s) => s.replace(/[,\s]+/g, " ");
  assert.equal(words(flowReview(text)), words(text));
});

test("a one-line review is left alone", () => {
  assert.equal(flowReview("Good shop , fair rate"), "Good shop , fair rate");
});
