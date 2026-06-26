import multerPkg from "multer";

// ESM <-> CJS interop (multer may export via default)
const multer = multerPkg?.default ?? multerPkg;

const storage = multer.memoryStorage();

export const upload = multer({ storage });
