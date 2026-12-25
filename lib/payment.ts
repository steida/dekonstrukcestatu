import { encodeQR } from "qr";

/**
 * Bank details for voluntary support. Pages, the CTA and the QR code all read
 * them from here, so they can never disagree.
 */
export const BANK_ACCOUNT_NUMBER = "1000701012";
export const BANK_CODE = "3030";
export const BANK_ACCOUNT = `${BANK_ACCOUNT_NUMBER}/${BANK_CODE}`;
export const IBAN = "CZ3630300000001000701012";
/** The IBAN in groups of four, as people read and type it. */
export const IBAN_DISPLAY = IBAN.replace(/(.{4})(?=.)/g, "$1 ");
export const PAYMENT_NOTE = "Dekonstrukce státu";

// Fail the build if the IBAN does not belong to the account or has a wrong
// check sum (ISO 13616: move the country code to the end, letters A=10…Z=35,
// the number mod 97 must be 1).
const bban = `${BANK_CODE}${"0".repeat(6)}${BANK_ACCOUNT_NUMBER.padStart(10, "0")}`;
const ibanDigits = `${IBAN.slice(4)}${IBAN.slice(0, 4)}`.replace(
  /[A-Z]/g,
  (c) => String(c.charCodeAt(0) - 55),
);
if (IBAN.slice(4) !== bban || BigInt(ibanDigits) % 97n !== 1n) {
  throw new Error(`IBAN ${IBAN} does not match account ${BANK_ACCOUNT}`);
}

// Banking apps show the QR message best as plain uppercase ASCII.
const qrMessage = PAYMENT_NOTE.normalize("NFD")
  .replace(/\p{M}/gu, "")
  .toUpperCase();

// SPAYD separates fields with "*" and limits MSG to 60 characters.
if (!/^[0-9A-Z $%+\-./:]{1,60}$/.test(qrMessage)) {
  throw new Error(`QR message "${qrMessage}" is not valid for SPAYD`);
}

/** QR Platba (SPAYD 1.0): account, currency and message, no amount. */
export const SPAYD = `SPD*1.0*ACC:${IBAN}*CC:CZK*MSG:${qrMessage}`;

/**
 * The QR Platba code as inline SVG, generated at build time (no client JS).
 * The wrapper element carries the accessible name, so the SVG is hidden.
 */
export const paymentQrSvg = (): string =>
  encodeQR(SPAYD, "svg", { border: 4 }).replace(
    "<svg ",
    '<svg aria-hidden="true" ',
  );
