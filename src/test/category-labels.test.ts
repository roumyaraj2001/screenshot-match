import { expect, it } from "vitest";

import { photoLabel, videoLabel } from "@/lib/category-labels";

it("names video tabs without photography and photo tabs without videos", () => {
  expect(videoLabel("Wedding Photography & Videos")).toBe("Wedding Videos");
  expect(photoLabel("Wedding Photography & Videos")).toBe("Wedding Photography");
  expect(photoLabel("Promotional Videos")).toBe("Promotional Photography");
  expect(videoLabel("Fashion & Portraits")).toBe("Fashion & Portraits");
});
