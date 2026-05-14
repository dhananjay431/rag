import {env} from "../config/env.js";
import {indexPdf} from "../services/ragService.js";
import {resolveFromRoot} from "../utils/fs.js";

const result = await indexPdf(resolveFromRoot(env.defaultPdfPath));
console.log(result);
