import assert from "node:assert/strict";
import { test } from "node:test";
import loader from "./cloudinary-loader.ts";
import { isAllowed, sign } from "./cloudinary.ts";

test("signature matches Cloudinary's documented example", () => {
  const params = {
    timestamp: "1315060510",
    public_id: "sample_image",
    eager: "w_400,h_300,c_pad|w_260,h_200,c_crop",
  };
  assert.equal(sign(params, "abcd"), "bfd09f95f331f558cbd1320e67aa8d488770583e");
});

test("loader inserts the transformation after /image/upload/ and leaves other URLs alone", () => {
  const src = "https://res.cloudinary.com/demo/image/upload/portfolio/abc";
  assert.equal(
    loader({ src, width: 640 }),
    "https://res.cloudinary.com/demo/image/upload/f_auto,q_auto,w_640/portfolio/abc",
  );
  assert.equal(loader({ src, width: 640, quality: 80 }).includes("q_80,w_640"), true);
  assert.equal(loader({ src: "/local.png", width: 10 }), "/local.png");
});

test("only jpg/png/webp/avif up to 10 MB are accepted", () => {
  const ok = { format: "webp", bytes: 1000, width: 10, height: 10 };
  assert.equal(isAllowed(ok), true);
  assert.equal(isAllowed({ ...ok, format: "svg" }), false);
  assert.equal(isAllowed({ ...ok, bytes: 10 * 1024 * 1024 + 1 }), false);
});
