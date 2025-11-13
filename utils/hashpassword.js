import { createHmac, randomBytes } from "crypto";

export const hashPassword = (password) => {
    const salt = randomBytes(256).toString('hex');
    const hashedPassword = createHmac('sha256',salt).update(password).digest('hex');
    return { hashedPassword, salt };
}
