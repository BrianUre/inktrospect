/** What the credentials actions report, and the data-access text behind it. */
const credentialsFailure = {
  cause: "connection failure",
  code: {
    wrongCredentials: "WRONG_CREDENTIALS",
    emailNotConfirmed: "EMAIL_NOT_CONFIRMED",
    refused: "CREDENTIALS_REFUSED",
    tooManyAttempts: "TOO_MANY_ATTEMPTS",
    requestFailed: "CREDENTIALS_REQUEST_FAILED",
  },
  fieldErrors: { email: "Enter a valid email address." },
};

export { credentialsFailure };
