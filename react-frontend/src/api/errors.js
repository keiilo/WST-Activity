// Laravel validation errors look like { message, errors: { field: [messages] } }.
// Returns the first field message, else the top-level message.
export const getErrorMessage = (err, fallback) => {
  const responseData = err && err.response && err.response.data;
  const fieldErrors = responseData && responseData.errors;
  const firstFieldError = fieldErrors ? Object.values(fieldErrors)[0] : null;

  return (
    (firstFieldError && firstFieldError[0]) ||
    (responseData && responseData.message) ||
    (err && err.message) ||
    fallback
  );
};
