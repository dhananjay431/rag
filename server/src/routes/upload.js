import {Router} from "express";
import multer from "multer";
import path from "node:path";
import {env} from "../config/env.js";
import {ensureDir, resolveFromRoot} from "../utils/fs.js";
import {indexPdf} from "../services/ragService.js";

await ensureDir(resolveFromRoot(env.uploadDir));

const upload = multer({
  dest: resolveFromRoot(env.uploadDir),
  limits: {fileSize: env.maxUploadMb * 1024 * 1024},
  fileFilter: (_req, file, cb) => {
    if (
      file.mimetype === "application/pdf" ||
      file.originalname.toLowerCase().endsWith(".pdf")
    )
      cb(null, true);
    else cb(new Error("Only PDF files are supported."));
  },
});

export const uploadRouter = Router();

uploadRouter.post("/", upload.single("pdf"), async (req, res, next) => {
  try {
    if (!req.file)
      return res
        .status(400)
        .json({error: "Missing PDF file field named 'pdf'."});
    const result = await indexPdf(path.resolve(req.file.path));
    res.json({message: "PDF indexed successfully.", ...result});
  } catch (error) {
    next(error);
  }
});
